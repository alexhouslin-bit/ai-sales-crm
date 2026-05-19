"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";

type AuthCardProps = {
  mode: "login" | "signup" | "forgot";
};

const copy = {
  login: {
    title: "Welcome back",
    subtitle: "Sign in to manage pipeline, follow-ups, and sales performance.",
    action: "Sign in",
    footer: "Need an account?",
    footerHref: "/signup",
    footerAction: "Create one"
  },
  signup: {
    title: "Create your workspace",
    subtitle: "Start with a premium CRM foundation for your sales organization.",
    action: "Create account",
    footer: "Already have an account?",
    footerHref: "/login",
    footerAction: "Sign in"
  },
  forgot: {
    title: "Reset password",
    subtitle: "Enter your email and Supabase Auth will send a reset link.",
    action: "Send reset link",
    footer: "Remembered it?",
    footerHref: "/login",
    footerAction: "Sign in"
  }
};

export function AuthCard({ mode }: AuthCardProps) {
  const content = copy[mode];
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const [fullName, setFullName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError(null);
    setStatus(null);
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
        if (loginError) throw loginError;
        router.replace(next);
        router.refresh();
      }

      if (mode === "signup") {
        const { error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: {
              full_name: fullName,
              organization_name: organizationName || `${fullName || "My"} Workspace`
            }
          }
        });
        if (signupError) throw signupError;
        setStatus("Check your email to verify your account. Your workspace will be ready after verification.");
      }

      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/login`
        });
        if (resetError) throw resetError;
        setStatus("Password reset link sent.");
      }
    } catch (authError) {
      setError(
        authError instanceof Error
          ? authError.message
          : "Authentication failed. Check your Supabase configuration and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md p-6">
      <div>
        <p className="text-sm font-semibold text-primary">RevenueOS</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal">{content.title}</h1>
        <p className="mt-3 text-sm leading-6 text-foreground/58">{content.subtitle}</p>
      </div>
      <form className="mt-6 space-y-4">
        {mode === "signup" && (
          <>
            <label className="block">
              <span className="text-sm font-medium">Full name</span>
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Organization</span>
              <input
                value={organizationName}
                onChange={(event) => setOrganizationName(event.target.value)}
                className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary"
              />
            </label>
          </>
        )}
        <label className="block">
          <span className="text-sm font-medium">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary"
          />
        </label>
        {mode !== "forgot" && (
          <label className="block">
            <span className="text-sm font-medium">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary"
            />
          </label>
        )}
        {error && <p className="rounded-md bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">{error}</p>}
        {status && <p className="rounded-md bg-success/10 p-3 text-sm text-success">{status}</p>}
        <Button className="w-full" type="button" onClick={submit} disabled={loading || !email || (mode !== "forgot" && !password)}>
          {loading ? "Working..." : content.action}
        </Button>
      </form>
      {mode === "login" && (
        <Link href="/forgot-password" className="mt-4 block text-sm font-medium text-primary">
          Forgot password?
        </Link>
      )}
      <p className="mt-6 text-sm text-foreground/58">
        {content.footer}{" "}
        <Link href={content.footerHref} className="font-semibold text-primary">
          {content.footerAction}
        </Link>
      </p>
    </Card>
  );
}
