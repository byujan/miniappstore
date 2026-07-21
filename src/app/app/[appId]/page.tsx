import { notFound } from "next/navigation";
import PhoneShell from "@/components/PhoneShell";
import { apps, getApp } from "@/apps/registry";

export function generateStaticParams() {
  return apps.map((a) => ({ appId: a.manifest.id }));
}

export default async function AppPage({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const { appId } = await params;
  const app = getApp(appId);
  if (!app) notFound();
  const { Component } = app;

  return (
    <PhoneShell title={app.manifest.name}>
      <Component />
    </PhoneShell>
  );
}
