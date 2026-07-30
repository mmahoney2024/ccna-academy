import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";
import { CredentialsForm } from "@/components/credentials-form";
import { getCurrentUser } from "@/lib/auth/session";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthCard title="Welcome back" subtitle="Sign in to CCNA Academy">
      <CredentialsForm mode="login" />
    </AuthCard>
  );
}
