"use client";

import { googleOAuthRedirect } from "@/lib/api/auth";
import { FaGoogle } from "react-icons/fa";

interface GoogleAuthButtonProps {
  label?: string;
}

export default function GoogleAuthButton({ label = "Continue with Google" }: GoogleAuthButtonProps) {
  return (
    <>
      {/* Divider */}
      <div className="relative my-4 flex items-center">
        <div className="flex-1 border-t border-border" />
        <span className="px-3 text-[11px] font-medium text-muted-foreground">
          or
        </span>
        <div className="flex-1 border-t border-border" />
      </div>

      {/* Google Button */}
      <button
        type="button"
        onClick={googleOAuthRedirect}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-card py-2.5 text-xs font-semibold text-foreground transition-all hover:bg-muted active:scale-[0.98]"
      >
        <FaGoogle className="size-4 text-[#4285F4]" />
        <span>{label}</span>
      </button>
    </>
  );
}
