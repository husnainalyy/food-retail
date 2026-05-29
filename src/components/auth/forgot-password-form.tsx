"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorMessage } from "@/components/common/error-message";
import { FormField } from "@/components/common/form-field";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import { createClient } from "@/lib/supabase/client";

type Step = "email" | "reset";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function sendOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      { redirectTo: `${window.location.origin}/forgot-password` }
    );

    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setStep("reset");
  }

  async function updatePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: "recovery",
    });

    if (verifyError) {
      setLoading(false);
      setError(verifyError.message);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    router.push("/login");
    router.refresh();
  }

  if (step === "email") {
    return (
      <FormShell loading={loading} onSubmit={sendOtp}>
        <FormField
          id="email"
          label="Email"
          inputProps={{
            type: "email",
            value: email,
            onChange: (e) => setEmail(e.target.value),
          }}
        />
        {error && <ErrorMessage message={error} />}
        <LoadingButton type="submit" className="w-full" loading={loading} loadingText="Sending…">
          Send code
        </LoadingButton>
      </FormShell>
    );
  }

  return (
    <FormShell loading={loading} onSubmit={updatePassword}>
      <FormField
        id="otp"
        label="One-time code"
        inputProps={{
          value: otp,
          onChange: (e) => setOtp(e.target.value),
          placeholder: "Enter code from email",
        }}
      />
      <FormField
        id="new-password"
        label="New password"
        inputProps={{
          type: "password",
          value: password,
          onChange: (e) => setPassword(e.target.value),
        }}
      />
      {error && <ErrorMessage message={error} />}
      <LoadingButton type="submit" className="w-full" loading={loading} loadingText="Updating…">
        Update password
      </LoadingButton>
    </FormShell>
  );
}
