"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { resendVerificationEmail } from "@/lib/api/auth";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import { LuMailWarning, LuLoader, LuX } from "react-icons/lu";

export default function EmailVerificationBanner() {
  const user = useAuthStore((state) => state.user);
  const [dismissed, setDismissed] = useState(false);

  const mutation = useMutation({
    mutationFn: resendVerificationEmail,
    onSuccess: (res) => {
      toast.success("Verification email sent!", {
        description: res.message || "Check your inbox.",
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const message =
        error.response?.data?.message || "Failed to resend. Try again.";
      toast.error("Error", { description: message });
    },
  });

  // Don't show if user is verified, not loaded, or dismissed
  if (!user || user.email_verified_at || dismissed) return null;

  return (
    <div className="relative border-b border-amber-300/30 bg-amber-50 px-4 py-2.5 dark:border-amber-700/30 dark:bg-amber-900/20">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <LuMailWarning className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="text-xs font-medium text-amber-800 dark:text-amber-200">
            Your email is not verified.{" "}
            <button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending}
              className="font-semibold underline underline-offset-2 hover:text-amber-900 dark:hover:text-amber-100 disabled:opacity-50"
            >
              {mutation.isPending ? (
                <span className="inline-flex items-center gap-1">
                  <LuLoader className="size-3 animate-spin" />
                  Sending…
                </span>
              ) : (
                "Resend verification email"
              )}
            </button>
          </p>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-200"
          aria-label="Dismiss"
        >
          <LuX className="size-4" />
        </button>
      </div>
    </div>
  );
}
