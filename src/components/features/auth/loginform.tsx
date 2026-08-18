"use client";

import { useState } from "react";
import { login, LoginFormInputs, loginSchema } from "@/lib";
import { resendVerificationByEmail } from "@/lib/api/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/store";
import Link from "next/link";
import {
  LuMail,
  LuLock,
  LuEye,
  LuEyeOff,
  LuArrowRight,
  LuLoader,
  LuMailWarning,
  LuCircleCheck,
} from "react-icons/lu";

function LoginForm() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect");
  const registeredSuccess = searchParams.get("registered") === "true";

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Unverified state
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  // Login Mutation
  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (response) => {
      setErrorMessage(null);
      setRequiresVerification(false);
      const token = response.data.token;
      const user = response.data.user;
      setAuth(user, token);

      toast.success("Welcome back!", {
        description: response.message || `Signed in as @${user.username}`,
      });

      if (redirectUrl) {
        if (user.role === "admin" || !redirectUrl.startsWith("/admin")) {
          router.replace(redirectUrl);
          return;
        }
      }

      const defaultRedirect = user.role === "admin" ? "/admin" : "/dashboard";
      router.replace(defaultRedirect);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const respData = error.response?.data;
      const status = error.response?.status;

      // Check if user email requires verification (403 or flag in response)
      if (status === 403 || respData?.requires_verification) {
        const emailToVerify = respData?.email || getValues("email");
        setRequiresVerification(true);
        setUnverifiedEmail(emailToVerify);
        setErrorMessage(
          respData?.message || "Please verify your email address first.",
        );
        return;
      }

      const message =
        respData?.message ||
        error.message ||
        "Login failed. Please check your credentials.";
      setErrorMessage(message);
      toast.error("Login failed", { description: message });
    },
  });

  // Resend By Email Mutation (Unauthenticated / Login Screen)
  const resendMutation = useMutation({
    mutationFn: resendVerificationByEmail,
    onSuccess: (res) => {
      toast.success("Verification email sent!", {
        description: res.message || "Please check your inbox.",
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const message =
        error.response?.data?.message || "Failed to resend verification email.";
      toast.error("Error", { description: message });
    },
  });

  const onSubmit = (data: LoginFormInputs) => {
    setErrorMessage(null);
    setRequiresVerification(false);
    loginMutation.mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-6 flex flex-col gap-4"
    >
      {/* Registration Success Banner */}
      {registeredSuccess && !requiresVerification && !errorMessage && (
        <div className="flex items-start gap-2.5 rounded-xl border border-green-500/30 bg-green-500/10 p-3.5 text-xs font-medium text-green-800 dark:text-green-200">
          <LuCircleCheck className="mt-0.5 size-4 shrink-0 text-green-600 dark:text-green-400" />
          <div>
            <p className="font-semibold">Registration Successful!</p>
            <p className="mt-0.5 text-muted-foreground">
              Please check your email inbox to verify your account before
              logging in.
            </p>
          </div>
        </div>
      )}

      {/* SCREEN 2: Unverified Email Warning Box */}
      {requiresVerification ? (
        <div className="rounded-xl border border-amber-300/50 bg-amber-500/10 p-4 text-xs">
          <div className="flex items-start gap-2.5">
            <LuMailWarning className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="flex flex-col gap-2">
              <div>
                <p className="font-semibold text-amber-900 dark:text-amber-200">
                  Please verify your email address first
                </p>
                <p className="mt-1 text-muted-foreground">
                  A verification link was sent to:{" "}
                  <span className="font-semibold text-foreground">
                    {unverifiedEmail}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => resendMutation.mutate(unverifiedEmail)}
                  disabled={resendMutation.isPending}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white shadow-sm hover:bg-amber-700 disabled:opacity-50"
                >
                  {resendMutation.isPending ? (
                    <>
                      <LuLoader className="size-3.5 animate-spin" />
                      <span>Sending…</span>
                    </>
                  ) : (
                    "Resend Verification Email"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setRequiresVerification(false)}
                  className="text-xs font-semibold text-muted-foreground hover:underline"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        errorMessage && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
            {errorMessage}
          </div>
        )
      )}

      {/* Email Field */}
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

      {/* Password Field */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="password"
            className="text-xs font-semibold text-foreground"
          >
            Password
          </label>
          <Link
            href="/forgot-password"
            className="text-[11px] font-semibold text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>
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

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loginMutation.isPending}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-primary-foreground shadow-md transition-all active:scale-[0.98] hover:bg-primary/90 disabled:opacity-50"
      >
        {loginMutation.isPending ? (
          <>
            <LuLoader className="size-4 animate-spin" />
            <span>Signing in…</span>
          </>
        ) : (
          <>
            <span>Sign In</span>
            <LuArrowRight className="size-4" />
          </>
        )}
      </button>
    </form>
  );
}

export default LoginForm;
