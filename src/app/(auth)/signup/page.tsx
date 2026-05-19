import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";

export default function SignupPage() {
  return <div className="mx-auto flex justify-center"><Suspense><AuthCard mode="signup" /></Suspense></div>;
}
