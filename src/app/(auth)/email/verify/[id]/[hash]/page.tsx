"use client";

import { useState, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resendVerificationByEmail } from "@/lib/api/auth";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import {
  LuCircleCheck,
  LuCircleX,
  LuArrowRight,
  LuMail,
  LuLoader,
} from "react-icons/lu";

interface VerifyPageProps {
  params: Promise<{
    id: string;
    hash: string;
  }>;
}

export default function VerifyEmailPage({ params }: VerifyPageProps) {
  use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read status and message from the query params set by Laravel redirect
  const status = searchParams.get("status"); // "success" | "already_verified" | "expired" | "error"
  const message = searchParams.get("message") || "";

  const isSuccess = status === "success" || status === "already_verified";
  const isExpired = status === "expired";

  const [resendEmail, setResendEmail] = useState("");

  // Resend mutation
  const resendMutation = useMutation({
    mutationFn: resendVerificationByEmail,
    onSuccess: (res) => {
      toast.success("Verification email sent!", {
        description: res.message || "Please check your inbox.",
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg =
        err.response?.data?.message || "Failed to send verification email.";
      toast.error("Error", { description: msg });
    },
  });

  // SCREEN: VERIFICATION SUCCESS
  if (isSuccess) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <LuCircleCheck className="size-7 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {status === "already_verified"
              ? "Already Verified"
              : "Email Verified!"}
          </h1>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed max-w-xs">
            {message ||
              "Your account is now fully active. You can start creating your storefront."}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            onClick={() => router.push("/login")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 active:scale-[0.98]"
          >
            <span>Continue to Login</span>
            <LuArrowRight className="size-4" />
          </button>
        </div>
      </div>
    );
  }

  // SCREEN: VERIFICATION EXPIRED / INVALID / ERROR
  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
      <div className="flex flex-col items-center text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
          <LuCircleX className="size-7 text-red-600 dark:text-red-400" />
        </div>
        <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {isExpired ? "Link Expired" : "Invalid Verification Link"}
        </h1>
        <p className="mt-2 text-xs text-muted-foreground leading-relaxed max-w-xs">
          {message || "This email verification link is no longer valid."}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-foreground">
            Enter your email to get a new link
          </label>
          <div className="relative">
            <LuMail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="email"
              placeholder="you@example.com"
              value={resendEmail}
              onChange={(e) => setResendEmail(e.target.value)}
              className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <button
          onClick={() => {
            if (!resendEmail) {
              toast.error("Please enter your email address");
              return;
            }
            resendMutation.mutate(resendEmail);
          }}
          disabled={resendMutation.isPending || !resendEmail}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 disabled:opacity-50"
        >
          {resendMutation.isPending ? (
            <>
              <LuLoader className="size-4 animate-spin" />
              <span>Sending…</span>
            </>
          ) : (
            <span>Resend Verification Email</span>
          )}
        </button>

        <Link
          href="/login"
          className="mt-2 text-center text-xs font-semibold text-primary hover:underline"
        >
          Back to Login
        </Link>
      </div>
    </div>
  );
}
