import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";
import { CredentialsForm } from "@/components/credentials-form";
import { getCurrentUser } from "@/lib/auth/session";

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthCard title="Create your account" subtitle="Start studying for the CCNA 200-301">
      <CredentialsForm mode="register" />
    </AuthCard>
  );
}
