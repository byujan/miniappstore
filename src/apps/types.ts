export interface AppManifest {
  /** URL-safe unique id, e.g. "egg-timer". */
  id: string;
  /** Display name under the home screen icon. */
  name: string;
  /** Emoji used as the icon. */
  icon: string;
  /** CSS background for the icon tile (color or gradient). */
  tileColor: string;
}
