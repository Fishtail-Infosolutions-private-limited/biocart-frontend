"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "@/lib/api/auth";
import {
  forgotPasswordSchema,
  ForgotPasswordFormInputs,
} from "@/lib/schema/auth";
import { toast } from "sonner";
import Link from "next/link";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCircleCheck,
  LuLoader,
  LuMail,
  LuSparkles,
} from "react-icons/lu";

export default function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormInputs>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const mutation = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (res) => {
      setSent(true);
      toast.success("Reset link sent!", {
        description: res.message || "Check your email for the reset link.",
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        "Failed to send reset link. Please try again.";
      toast.error("Error", { description: message });
    },
  });

  const onSubmit = (data: ForgotPasswordFormInputs) => {
    setSentEmail(data.email);
    mutation.mutate(data);
  };

  // Success state — password reset email sent
  if (sent) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <LuCircleCheck className="size-7 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
            Check your email
          </h1>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed max-w-xs">
            We&apos;ve sent a password reset link to{" "}
            <span className="font-semibold text-foreground">{sentEmail}</span>.
            Please check your inbox.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/login"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90"
          >
            <LuArrowLeft className="size-4" />
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  // Form state
  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
      {/* Header */}
      <div className="flex flex-col items-center text-center">
        <Link href="/" className="group flex items-center justify-center mb-1">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-transform group-hover:scale-105">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6 text-primary-foreground"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </div>
        </Link>
        <h1 className="mt-4 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Forgot your password?
        </h1>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <span>No worries, we&apos;ll send you reset instructions</span>
          <LuSparkles className="size-3 text-primary" />
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="email"
            className="text-xs font-semibold text-foreground"
          >
            Email Address
          </label>
          <div className="relative">
            <LuMail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              {...register("email")}
              className={`w-full rounded-xl border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none ${
                errors.email
                  ? "border-destructive focus:ring-1 focus:ring-destructive"
                  : "border-border focus:border-primary focus:ring-1 focus:ring-primary"
              }`}
            />
          </div>
          {errors.email && (
            <span className="text-[11px] text-destructive">
              {errors.email.message}
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-primary-foreground shadow-md transition-all active:scale-[0.98] hover:bg-primary/90 disabled:opacity-50"
        >
          {mutation.isPending ? (
            <>
              <LuLoader className="size-4 animate-spin" />
              <span>Sending…</span>
            </>
          ) : (
            <>
              <span>Send Reset Link</span>
              <LuArrowRight className="size-4" />
            </>
          )}
        </button>
      </form>

      {/* Back to login */}
      <div className="mt-6 border-t border-border pt-4 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <LuArrowLeft className="size-3" />
          Back to login
        </Link>
      </div>
    </div>
  );
}
