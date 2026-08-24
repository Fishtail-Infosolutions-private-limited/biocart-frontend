"use client";

import { useState, useEffect, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { resetPassword, verifyResetToken } from "@/lib/api/auth";
import {
  resetPasswordSchema,
  ResetPasswordFormInputs,
} from "@/lib/schema/auth";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LuLock,
  LuEye,
  LuEyeOff,
  LuArrowRight,
  LuLoader,
  LuArrowLeft,
  LuCircleCheck,
  LuCircleX,
  LuSparkles,
} from "react-icons/lu";

function ResetPasswordFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [verifying, setVerifying] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormInputs>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email, token },
  });

  // Verify token on mount
  useEffect(() => {
    if (!email || !token) {
      setTokenValid(false);
      setVerifying(false);
      return;
    }

    verifyResetToken({ email, token })
      .then((res) => {
        setTokenValid(res.success);
      })
      .catch(() => {
        setTokenValid(false);
      })
      .finally(() => setVerifying(false));
  }, [email, token]);

  const mutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: (res) => {
      setSuccess(true);
      toast.success("Password reset!", {
        description:
          res.message || "You can now log in with your new password.",
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        "Failed to reset password. The link may have expired.";
      toast.error("Error", { description: message });
    },
  });

  const onSubmit = (data: ResetPasswordFormInputs) => {
    mutation.mutate(data);
  };

  // Loading — verifying token
  if (verifying) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <LuLoader className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Verifying your reset link…
          </p>
        </div>
      </div>
    );
  }

  // Invalid or expired token
  if (tokenValid === false) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <LuCircleX className="size-7 text-red-600 dark:text-red-400" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
            Invalid or expired link
          </h1>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed max-w-xs">
            This password reset link is invalid or has expired. Please request a
            new one.
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/forgot-password"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 active:scale-[0.98]"
          >
            Request New Link
            <LuArrowRight className="size-4" />
          </Link>
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 text-xs font-semibold text-primary hover:underline"
          >
            <LuArrowLeft className="size-3" />
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  // Success — password reset
  if (success) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <LuCircleCheck className="size-7 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
            Password reset successful!
          </h1>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Your password has been updated. You can now log in.
          </p>
        </div>
        <div className="mt-6">
          <button
            onClick={() => router.push("/login")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 active:scale-[0.98]"
          >
            Go to Login
            <LuArrowRight className="size-4" />
          </button>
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
          Set new password
        </h1>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <span>Must be at least 6 characters long</span>
          <LuSparkles className="size-3 text-primary" />
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-4"
      >
        {/* Hidden fields */}
        <input type="hidden" {...register("email")} />
        <input type="hidden" {...register("token")} />

        {/* New Password */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="text-xs font-semibold text-foreground"
          >
            New Password
          </label>
          <div className="relative">
            <LuLock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              {...register("password")}
              className={`w-full rounded-xl border bg-background py-2.5 pl-9 pr-10 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none ${
                errors.password
                  ? "border-destructive focus:ring-1 focus:ring-destructive"
                  : "border-border focus:border-primary focus:ring-1 focus:ring-primary"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <LuEyeOff className="size-4" />
              ) : (
                <LuEye className="size-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <span className="text-[11px] text-destructive">
              {errors.password.message}
            </span>
          )}
        </div>

        {/* Confirm Password */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="password_confirmation"
            className="text-xs font-semibold text-foreground"
          >
            Confirm Password
          </label>
          <div className="relative">
            <LuLock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="password_confirmation"
              type={showConfirm ? "text" : "password"}
              placeholder="••••••••"
              {...register("password_confirmation")}
              className={`w-full rounded-xl border bg-background py-2.5 pl-9 pr-10 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none ${
                errors.password_confirmation
                  ? "border-destructive focus:ring-1 focus:ring-destructive"
                  : "border-border focus:border-primary focus:ring-1 focus:ring-primary"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showConfirm ? (
                <LuEyeOff className="size-4" />
              ) : (
                <LuEye className="size-4" />
              )}
            </button>
          </div>
          {errors.password_confirmation && (
            <span className="text-[11px] text-destructive">
              {errors.password_confirmation.message}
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
              <span>Resetting…</span>
            </>
          ) : (
            <>
              <span>Reset Password</span>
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

export default function ResetPasswordForm() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <LuLoader className="size-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading…</p>
          </div>
        </div>
      }
    >
      <ResetPasswordFormInner />
    </Suspense>
  );
}
