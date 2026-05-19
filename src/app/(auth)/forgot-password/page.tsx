import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";

export default function ForgotPasswordPage() {
  return <div className="mx-auto flex justify-center"><Suspense><AuthCard mode="forgot" /></Suspense></div>;
}
