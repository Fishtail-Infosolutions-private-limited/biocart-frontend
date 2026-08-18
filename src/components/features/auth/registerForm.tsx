"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { register } from "@/lib/api/auth";
import { registerSchema, RegisterFormInputs } from "@/lib/schema/auth";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import {
  LuEye,
  LuEyeOff,
  LuUser,
  LuMail,
  LuLock,
  LuArrowRight,
  LuLoader,
  LuCheck,
  LuX,
} from "react-icons/lu";

export function RegisterForm() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register: registerField,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      password_confirmation: "",
    },
  });

  const passwordValue = watch("password") || "";

  // Password requirement checks for visual feedback
  const passwordChecks = {
    length: passwordValue.length >= 8,
    uppercase: /[A-Z]/.test(passwordValue),
    lowercase: /[a-z]/.test(passwordValue),
    number: /[0-9]/.test(passwordValue),
    special: /[^A-Za-z0-9]/.test(passwordValue),
  };

  const registerMutation = useMutation({
    mutationFn: (data: RegisterFormInputs) => register(data),
    onSuccess: (res) => {
      setErrorMessage(null);

      // Ensure any existing token is cleared so proxy.ts does not redirect to dashboard
      logout();

      // Show toast
      toast.success("Registration successful!", {
        description:
          res.message ||
          "Please check your email to verify your account before logging in.",
        duration: 6000,
      });

      // Redirect directly to login page with registered query parameter
      router.replace("/login?registered=true");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        "Registration failed. Please check your details and try again.";
      setErrorMessage(message);
      toast.error("Registration failed", { description: message });
    },
  });

  const onSubmit = (data: RegisterFormInputs) => {
    setErrorMessage(null);
    registerMutation.mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-6 flex flex-col gap-4"
    >
      {errorMessage && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
          {errorMessage}
        </div>
      )}

      {/* Full Name Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-foreground">
          Full Name
        </label>
        <div className="relative">
          <LuUser className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="John Doe"
            {...registerField("name")}
            className={`w-full rounded-xl border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
              errors.name
                ? "border-destructive focus:ring-1 focus:ring-destructive"
                : "border-border focus:border-primary focus:ring-1 focus:ring-primary"
            }`}
          />
        </div>
        {errors.name && (
          <span className="text-[11px] text-destructive">
            {errors.name.message}
          </span>
        )}
      </div>

      {/* Email Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-foreground">
          Email Address
        </label>
        <div className="relative">
          <LuMail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="email"
            placeholder="name@example.com"
            {...registerField("email")}
            className={`w-full rounded-xl border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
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

      {/* Password Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-foreground">
          Password
        </label>
        <div className="relative">
          <LuLock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            {...registerField("password")}
            className={`w-full rounded-xl border bg-background py-2.5 pl-9 pr-10 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
              errors.password
                ? "border-destructive focus:ring-1 focus:ring-destructive"
                : "border-border focus:border-primary focus:ring-1 focus:ring-primary"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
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

        {/* Live Password Strength Requirements Checklist */}
        {passwordValue.length > 0 && (
          <div className="mt-1 rounded-xl bg-muted/40 p-2.5 space-y-1 border border-border/40 text-[11px]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
              Password Requirements:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
              <div
                className={`flex items-center gap-1.5 ${
                  passwordChecks.length
                    ? "text-green-600 dark:text-green-400 font-medium"
                    : "text-muted-foreground"
                }`}
              >
                {passwordChecks.length ? (
                  <LuCheck className="size-3 shrink-0" />
                ) : (
                  <LuX className="size-3 shrink-0 text-muted-foreground/60" />
                )}
                <span>At least 8 characters</span>
              </div>
              <div
                className={`flex items-center gap-1.5 ${
                  passwordChecks.uppercase
                    ? "text-green-600 dark:text-green-400 font-medium"
                    : "text-muted-foreground"
                }`}
              >
                {passwordChecks.uppercase ? (
                  <LuCheck className="size-3 shrink-0" />
                ) : (
                  <LuX className="size-3 shrink-0 text-muted-foreground/60" />
                )}
                <span>One uppercase letter (A-Z)</span>
              </div>
              <div
                className={`flex items-center gap-1.5 ${
                  passwordChecks.lowercase
                    ? "text-green-600 dark:text-green-400 font-medium"
                    : "text-muted-foreground"
                }`}
              >
                {passwordChecks.lowercase ? (
                  <LuCheck className="size-3 shrink-0" />
                ) : (
                  <LuX className="size-3 shrink-0 text-muted-foreground/60" />
                )}
                <span>One lowercase letter (a-z)</span>
              </div>
              <div
                className={`flex items-center gap-1.5 ${
                  passwordChecks.number
                    ? "text-green-600 dark:text-green-400 font-medium"
                    : "text-muted-foreground"
                }`}
              >
                {passwordChecks.number ? (
                  <LuCheck className="size-3 shrink-0" />
                ) : (
                  <LuX className="size-3 shrink-0 text-muted-foreground/60" />
                )}
                <span>One number (0-9)</span>
              </div>
              <div
                className={`flex items-center gap-1.5 ${
                  passwordChecks.special
                    ? "text-green-600 dark:text-green-400 font-medium"
                    : "text-muted-foreground"
                }`}
              >
                {passwordChecks.special ? (
                  <LuCheck className="size-3 shrink-0" />
                ) : (
                  <LuX className="size-3 shrink-0 text-muted-foreground/60" />
                )}
                <span>One special character</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Password Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-foreground">
          Confirm Password
        </label>
        <div className="relative">
          <LuLock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="••••••••"
            {...registerField("password_confirmation")}
            className={`w-full rounded-xl border bg-background py-2.5 pl-9 pr-10 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
              errors.password_confirmation
                ? "border-destructive focus:ring-1 focus:ring-destructive"
                : "border-border focus:border-primary focus:ring-1 focus:ring-primary"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {showConfirmPassword ? (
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

      {/* Submit Button */}
      <button
        type="submit"
        disabled={registerMutation.isPending}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-primary-foreground shadow-md transition-all active:scale-[0.98] hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
      >
        {registerMutation.isPending ? (
          <>
            <LuLoader className="size-4 animate-spin" />
            <span>Creating account...</span>
          </>
        ) : (
          <>
            <span>Create Account</span>
            <LuArrowRight className="size-4" />
          </>
        )}
      </button>
    </form>
  );
}

export default RegisterForm;
