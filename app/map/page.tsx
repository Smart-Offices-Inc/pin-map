import { MapApp } from "@/components/map/MapApp";
import { auth } from "@/lib/auth";
import type { AppUser } from "@/lib/types";
import { redirect } from "next/navigation";

export default async function MapPage() {
  if (process.env.ELECTRON_MODE === "1") {
    return <MapApp user={{}} />;
  }

  const session = await auth();
  if (!session) redirect("/login");

  const user: AppUser = {
    name: session.user?.name ?? null,
    email: session.user?.email ?? null,
    image: session.user?.image ?? null,
  };

  return <MapApp user={user} />;
}
