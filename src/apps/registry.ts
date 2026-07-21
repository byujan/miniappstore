import type { ComponentType } from "react";
import type { AppManifest } from "./types";

import eggTimerManifest from "./egg-timer/manifest";
import EggTimerApp from "./egg-timer/App";
import notesManifest from "./notes/manifest";
import NotesApp from "./notes/App";
import settingsManifest from "./settings/manifest";
import SettingsApp from "./settings/App";

export interface RegisteredApp {
  manifest: AppManifest;
  Component: ComponentType;
}

/**
 * To install a new mini app: add a folder under src/apps/ with a manifest.ts
 * and an App.tsx, then add one entry here.
 */
export const apps: RegisteredApp[] = [
  { manifest: eggTimerManifest, Component: EggTimerApp },
  { manifest: notesManifest, Component: NotesApp },
  { manifest: settingsManifest, Component: SettingsApp },
];

export function getApp(id: string): RegisteredApp | undefined {
  return apps.find((a) => a.manifest.id === id);
}
