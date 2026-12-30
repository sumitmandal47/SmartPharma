import LoginForm from "@/app/src/components/page/LoginForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login | Smart Pharma Network",
  description:
    "Sign in to your Smart Pharma Network account to manage retail, wholesale, inventory, and medicine intelligence.",
};

export default function LoginPage() {
  return <LoginForm />;
}
