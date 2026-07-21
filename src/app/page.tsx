import PhoneShell from "@/components/PhoneShell";
import HomeScreen from "@/components/HomeScreen";

export default function Home() {
  return (
    <PhoneShell showHomeIndicator={false}>
      <HomeScreen />
    </PhoneShell>
  );
}
