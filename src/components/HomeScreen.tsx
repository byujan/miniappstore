import { apps } from "@/apps/registry";
import AppIcon from "./AppIcon";

export default function HomeScreen() {
  return (
    <div
      className="flex flex-1 flex-col"
      style={{
        background:
          "radial-gradient(120% 90% at 50% 0%, #1e3a5f 0%, #0f172a 55%, #020617 100%)",
      }}
    >
      <div className="grid grid-cols-4 gap-x-2 gap-y-6 px-5 py-6">
        {apps.map((app) => (
          <AppIcon key={app.manifest.id} manifest={app.manifest} />
        ))}
      </div>
    </div>
  );
}
