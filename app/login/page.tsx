import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getServerSession } from "@/lib/auth/guards";
import { getDefaultRedirectForRole } from "@/lib/auth/roles";
import LoginForm from "@/app/src/components/page/LoginForm";

export const metadata: Metadata = {
  title: "Login | Smart Pharma Network",
  description:
    "Sign in to your Smart Pharma Network account to manage retail, wholesale, inventory, and medicine intelligence.",
};

async function LoginPageGate() {
  const session = await getServerSession();
  if (session) {
    const target = getDefaultRedirectForRole(session.user.role);
    if (target !== "/login") {
      redirect(target);
    }
  }
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginForm />}>
      <LoginPageGate />
    </Suspense>
  );
}
