import { redirect } from "next/navigation";
import { hasDb } from "@/db";
import { currentUser } from "@/lib/auth";
import Workspace from "@/components/Workspace";
import { DEMO_WORKSPACE, DEMO_MESSAGES } from "@/lib/demoWorkspace";

export const dynamic = "force-dynamic";

export default async function RequestWorkspace({ params }: { params: { id: string } }) {
  if (!hasDb()) return <div className="container-x py-8"><Workspace id="demo" initial={DEMO_WORKSPACE} demoMessages={DEMO_MESSAGES} meId="client" /></div>;
  const user = await currentUser();
  if (!user) redirect(`/login?next=/dashboard/r/${params.id}`);
  return <div className="container-x py-8"><Workspace id={params.id} meId={user.id} /></div>;
}
