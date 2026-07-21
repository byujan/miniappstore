"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/lib/app-sdk";
import PhoneShell from "./PhoneShell";

/**
 * When Supabase is configured, requires email + password sign-in before
 * showing the phone. In local mode (no Supabase env vars) it renders through.
 */
export default function AuthGate({ children }: { children: ReactNode }) {
  const { cloud, user, loading, signIn, signUp } = useAuth();

  if (!cloud || user) return <>{children}</>;

  if (loading) {
    return (
      <PhoneShell showHomeIndicator={false}>
        <AuthBackground>
          <div className="flex flex-1 items-center justify-center">
            <Spinner className="h-6 w-6 text-neutral-500" />
          </div>
        </AuthBackground>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell showHomeIndicator={false}>
      <AuthBackground>
        <AuthForm />
      </AuthBackground>
    </PhoneShell>
  );
}

function AuthBackground({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex flex-1 flex-col"
      style={{
        background:
          "radial-gradient(130% 80% at 50% -10%, #1e3a5f 0%, #0f172a 55%, #020617 100%)",
      }}
    >
      {children}
    </div>
  );
}

function AuthForm() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isSignin = mode === "signin";

  function switchMode(next: "signin" | "signup") {
    setMode(next);
    setError(null);
    setNotice(null);
    setConfirmPassword("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!isSignin && password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    const fn = isSignin ? signIn : signUp;
    const { error, needsConfirmation } = await fn(email.trim(), password);
    setBusy(false);
    if (error) {
      setError(error);
    } else if (needsConfirmation) {
      setNotice("Account created. Check your email to confirm, then sign in.");
      setMode("signin");
    }
    // On success with a session, onAuthStateChange swaps in the app.
  }

  return (
    <div className="flex flex-1 flex-col justify-center px-7 py-8">
      {/* Brand */}
      <div className="mb-8 flex flex-col items-center gap-4">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-[1.4rem] text-5xl shadow-xl shadow-blue-900/40"
          style={{ background: "linear-gradient(135deg, #3b82f6, #1d4ed8)" }}
        >
          📱
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight">Mini App Store</h1>
          <p className="mt-1 text-sm text-neutral-400">
            {isSignin
              ? "Sign in to sync your apps everywhere"
              : "Create an account to get started"}
          </p>
        </div>
      </div>

      {/* Segmented control */}
      <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-neutral-800/70 p-1 text-sm font-semibold backdrop-blur">
        {(["signin", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={`rounded-xl py-2.5 transition-colors ${
              mode === m
                ? "bg-white text-black shadow"
                : "text-neutral-300"
            }`}
          >
            {m === "signin" ? "Sign In" : "Sign Up"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3">
        <Field
          icon={<MailIcon />}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="Email address"
        />
        <Field
          icon={<LockIcon />}
          type={showPassword ? "text" : "password"}
          required
          minLength={6}
          autoComplete={isSignin ? "current-password" : "new-password"}
          value={password}
          onChange={setPassword}
          placeholder="Password"
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="px-1 text-neutral-500 active:text-neutral-300"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          }
        />

        {!isSignin && (
          <>
            <Field
              icon={<LockIcon />}
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Confirm password"
            />
            {confirmPassword.length > 0 && password !== confirmPassword ? (
              <p className="px-1 text-xs text-red-400">
                Passwords don&apos;t match.
              </p>
            ) : (
              <p className="px-1 text-xs text-neutral-500">
                Use at least 6 characters.
              </p>
            )}
          </>
        )}

        {error && (
          <Banner tone="error">
            {error}
          </Banner>
        )}
        {notice && (
          <Banner tone="success">
            {notice}
          </Banner>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 font-semibold shadow-lg shadow-blue-900/40 transition-colors active:bg-blue-700 disabled:opacity-60"
        >
          {busy && <Spinner className="h-4 w-4" />}
          {busy ? "Please wait…" : isSignin ? "Sign In" : "Create Account"}
        </button>
      </form>

      <p className="mt-8 text-center text-xs leading-relaxed text-neutral-600">
        Your data is private and synced securely across your devices.
      </p>
    </div>
  );
}

function Field({
  icon,
  trailing,
  value,
  onChange,
  ...rest
}: {
  icon: ReactNode;
  trailing?: ReactNode;
  value: string;
  onChange: (v: string) => void;
} & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange"
>) {
  return (
    <label className="flex items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/80 px-4 py-3.5 backdrop-blur focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30">
      <span className="text-neutral-500">{icon}</span>
      <input
        {...rest}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-neutral-500"
      />
      {trailing}
    </label>
  );
}

function Banner({
  tone,
  children,
}: {
  tone: "error" | "success";
  children: ReactNode;
}) {
  const styles =
    tone === "error"
      ? "border-red-500/30 bg-red-500/10 text-red-300"
      : "border-green-500/30 bg-green-500/10 text-green-300";
  return (
    <div
      className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${styles}`}
    >
      <span className="mt-0.5 shrink-0">{tone === "error" ? "⚠️" : "✓"}</span>
      <span>{children}</span>
    </div>
  );
}

function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"
      />
    </svg>
  );
}

/* Icons (inline, no dependencies) */
const iconProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function MailIcon() {
  return (
    <svg {...iconProps}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 5L2 7" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
function EyeIcon() {
  return (
    <svg {...iconProps}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function EyeOffIcon() {
  return (
    <svg {...iconProps}>
      <path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68" />
      <path d="M6.6 6.6A13.3 13.3 0 0 0 2 12s3.5 7 10 7a9.1 9.1 0 0 0 4.7-1.3" />
      <path d="m2 2 20 20" />
    </svg>
  );
}
