"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorMessage } from "@/components/common/error-message";
import { FormField } from "@/components/common/form-field";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <FormShell loading={loading} onSubmit={handleSubmit}>
      <FormField
        id="email"
        label="Email"
        inputProps={{
          type: "email",
          autoComplete: "email",
          value: email,
          onChange: (e) => setEmail(e.target.value),
        }}
      />
      <FormField
        id="password"
        label="Password"
        inputProps={{
          type: "password",
          autoComplete: "current-password",
          value: password,
          onChange: (e) => setPassword(e.target.value),
        }}
      />
      {error && <ErrorMessage message={error} />}
      <LoadingButton type="submit" className="w-full" loading={loading} loadingText="Signing in…">
        Sign in
      </LoadingButton>
    </FormShell>
  );
}
