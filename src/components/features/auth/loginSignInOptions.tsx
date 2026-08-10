"use client";

import React from "react";
import { FaGoogle } from "react-icons/fa";
import { toast } from "sonner";

const LoginSignInOptions: React.FC = () => {
  const handleGoogleSignIn = () => {
    toast.info("Redirecting to Google Sign-in...");
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
    window.location.href = `${API_BASE}/auth/google/redirect`;
  };

  return (
    <div className="space-y-4">
      {/* Divider with "or" */}
      <div className="relative flex items-center">
        <div className="flex-1 border-t border-border"></div>
        <span className="px-4 text-sm text-muted-foreground">
          or continue with
        </span>
        <div className="flex-1 border-t border-border"></div>
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl border border-border bg-background text-foreground hover:bg-muted/50 transition-colors duration-200"
      >
        <FaGoogle className="w-4 h-4 text-[#DB4437]" />
        <span className="font-medium text-xs">Sign in with Google</span>
      </button>
    </div>
  );
};

export default LoginSignInOptions;
