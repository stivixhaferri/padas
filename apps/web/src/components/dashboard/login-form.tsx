"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";

export function LoginForm({ firstRun }: { firstRun: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setPending(true);
    setError("");
    const result = firstRun
      ? await authClient.signUp.email({ email, password, name: String(form.get("name")) })
      : await authClient.signIn.email({ email, password });
    if (result.error) {
      setError(result.error.message || "Something went wrong. Try again.");
      setPending(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <Card className="w-full max-w-sm bg-transparent ring-0">
      <CardHeader>
        <CardTitle className="text-3xl font-medium tracking-[-0.03em]">{firstRun ? "Create the admin account" : "Sign in"}</CardTitle>
        <CardDescription>
          {firstRun
            ? "This is the first account, so it gets full access to the dashboard."
            : "Use your team account to manage the shop."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit}>
          <FieldGroup>
            {firstRun && (
              <Field>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input id="name" name="name" autoComplete="name" required minLength={2} />
              </Field>
            )}
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={firstRun ? "new-password" : "current-password"}
                required
                minLength={8}
              />
              {firstRun && <FieldDescription>At least 8 characters.</FieldDescription>}
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <Button type="submit" size="lg" disabled={pending}>
              {pending && <Spinner />}
              {firstRun ? "Create account" : "Sign in"}
            </Button>
          </FieldGroup>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          <Link href={"/" as Route} className="underline underline-offset-4 hover:text-foreground">
            Back to the shop
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
