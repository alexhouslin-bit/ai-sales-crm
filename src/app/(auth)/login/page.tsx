import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";

export default function LoginPage() {
  return <div className="mx-auto flex justify-center"><Suspense><AuthCard mode="login" /></Suspense></div>;
}
