"use client";

import { useAuth } from "@/lib/app-sdk";

export default function SettingsApp() {
  const { cloud, user, signOut } = useAuth();

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <div className="rounded-2xl bg-neutral-900 p-4">
        <div className="text-sm text-neutral-500">Account</div>
        {!cloud ? (
          <p className="mt-1 text-neutral-300">
            Local mode — Supabase isn&apos;t configured, so data stays in this
            browser only.
          </p>
        ) : user ? (
          <>
            <p className="mt-1 font-medium">{user.email}</p>
            <p className="text-sm text-neutral-500">
              Data syncs across your devices.
            </p>
            <button
              onClick={signOut}
              className="mt-4 w-full rounded-xl bg-neutral-800 py-3 font-semibold text-red-400"
            >
              Sign out
            </button>
          </>
        ) : (
          <p className="mt-1 text-neutral-300">Not signed in.</p>
        )}
      </div>

      <div className="rounded-2xl bg-neutral-900 p-4 text-sm text-neutral-500">
        Mini App Store v1 · add apps by dropping a folder in{" "}
        <code className="text-neutral-400">src/apps/</code>
      </div>
    </div>
  );
}
