import { LoginPage } from "@/components/auth/LoginPage";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Login() {
  if (process.env.ELECTRON_MODE === "1") redirect("/map");
  const session = await auth();
  if (session) redirect("/map");
  return <LoginPage />;
}
