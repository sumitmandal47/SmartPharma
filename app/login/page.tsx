import type { Metadata } from "next";
import LoginForm from "../src/components/page/LoginForm";

export const metadata: Metadata = {
  title: "Login | Smart Pharma Network",
  description:
    "Sign in to your Smart Pharma Network account to manage retail, wholesale, inventory, and medicine intelligence.",
};

export default function LoginPage() {
  return <LoginForm />;
}
