"use client";

/**
 * The Mini App SDK. Mini apps never touch Supabase directly — they use
 * useAppStorage() for persistence and useAuth() for account state. This is
 * the contract a future in-browser app builder will generate code against.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

// ---------------------------------------------------------------------------
// Auth

interface AuthResult {
  error: string | null;
  /** True when sign-up succeeded but email confirmation is still required. */
  needsConfirmation?: boolean;
}

interface AuthState {
  /** Whether Supabase is configured; false = local-only mode, no login. */
  cloud: boolean;
  user: User | null;
  /** True while the initial session is being loaded. */
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const NOT_CONFIGURED: AuthResult = { error: "Supabase is not configured" };

const AuthContext = createContext<AuthState>({
  cloud: false,
  user: null,
  loading: false,
  signIn: async () => NOT_CONFIGURED,
  signUp: async () => NOT_CONFIGURED,
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange(
      (_event: string, session: Session | null) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = getSupabase();
    if (!supabase) return NOT_CONFIGURED;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const supabase = getSupabase();
    if (!supabase) return NOT_CONFIGURED;
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    // If email confirmation is enabled, no session is returned yet.
    return { error: null, needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    await getSupabase()?.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider
      value={{ cloud: supabaseConfigured, user, loading, signIn, signUp, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Storage

const localKey = (appId: string, key: string) => `mas:${appId}:${key}`;

function readLocal<T>(appId: string, key: string): T | undefined {
  try {
    const raw = localStorage.getItem(localKey(appId, key));
    return raw === null ? undefined : (JSON.parse(raw) as T);
  } catch {
    return undefined;
  }
}

interface AppStorage<T> {
  value: T;
  setValue: (next: T | ((prev: T) => T)) => void;
  /** True until the initial value has been loaded. */
  loading: boolean;
}

const WRITE_DEBOUNCE_MS = 400;

/**
 * Persistent per-app key/value storage. Optimistic: setValue updates state
 * immediately and syncs to Supabase (or localStorage) in the background.
 * When signed in, data lives in the `app_data` table and follows the user
 * across devices; otherwise it stays in this browser's localStorage.
 */
export function useAppStorage<T>(
  appId: string,
  key: string,
  defaultValue: T
): AppStorage<T> {
  const { user } = useAuth();
  const [value, setValueState] = useState<T>(defaultValue);
  const [loading, setLoading] = useState(true);
  const writeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  const userId = user?.id ?? null;

  // Initial load (and reload when auth state changes).
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    async function load() {
      if (userId) {
        const supabase = getSupabase()!;
        const { data } = await supabase
          .from("app_data")
          .select("value")
          .eq("app_id", appId)
          .eq("key", key)
          .maybeSingle();
        if (cancelled) return;
        if (data) setValueState(data.value as T);
        else {
          // First sign-in on this device: migrate any local value up.
          const local = readLocal<T>(appId, key);
          if (local !== undefined) {
            setValueState(local);
            await supabase.from("app_data").upsert({
              user_id: userId,
              app_id: appId,
              key,
              value: local,
            });
          }
        }
      } else {
        const local = readLocal<T>(appId, key);
        if (!cancelled && local !== undefined) setValueState(local);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
    // defaultValue intentionally excluded; it must be stable per call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appId, key, userId]);

  const flush = useCallback(
    (next: T) => {
      try {
        localStorage.setItem(localKey(appId, key), JSON.stringify(next));
      } catch {
        // storage full / private mode — optimistic state still works
      }
      if (userId) {
        getSupabase()!
          .from("app_data")
          .upsert({
            user_id: userId,
            app_id: appId,
            key,
            value: next,
            updated_at: new Date().toISOString(),
          })
          .then(({ error }) => {
            if (error) console.error(`[app-sdk] sync failed for ${appId}/${key}:`, error.message);
          });
      }
    },
    [appId, key, userId]
  );

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(valueRef.current) : next;
      setValueState(resolved);
      if (writeTimer.current) clearTimeout(writeTimer.current);
      writeTimer.current = setTimeout(() => flush(resolved), WRITE_DEBOUNCE_MS);
    },
    [flush]
  );

  // Flush pending writes on unmount.
  useEffect(() => {
    return () => {
      if (writeTimer.current) {
        clearTimeout(writeTimer.current);
        flush(valueRef.current);
      }
    };
  }, [flush]);

  return { value, setValue, loading };
}
