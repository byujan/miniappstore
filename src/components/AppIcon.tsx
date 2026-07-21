import Link from "next/link";
import type { AppManifest } from "@/apps/types";

export default function AppIcon({ manifest }: { manifest: AppManifest }) {
  return (
    <Link
      href={`/app/${manifest.id}`}
      className="flex flex-col items-center gap-1.5 transition-transform active:scale-90"
    >
      <span
        className="flex h-16 w-16 items-center justify-center rounded-2xl text-4xl shadow-lg"
        style={{ background: manifest.tileColor }}
      >
        {manifest.icon}
      </span>
      <span className="text-xs font-medium text-white drop-shadow">
        {manifest.name}
      </span>
    </Link>
  );
}
