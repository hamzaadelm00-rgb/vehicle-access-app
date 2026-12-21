import { VmsShell } from "@/components/vms/VmsShell";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getSessionUser();
  const demoMode = process.env.DEMO_MODE === "true";
  return <VmsShell initialUser={user} demoMode={demoMode} />;
}
