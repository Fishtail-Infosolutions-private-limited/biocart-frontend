"use client";

import Link from "next/link";
import LoginForm from "@/components/features/auth/loginform";
import GoogleAuthButton from "@/components/features/auth/googleAuthButton";
import { LuSparkles } from "react-icons/lu";

function LoginPage() {
  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#E1306C] via-[#FCAF45] to-[#0095F6] text-white font-extrabold text-xl shadow-md">
          B
        </div>
        <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Welcome back to Bio-Cart
        </h1>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <span>Log in to manage your storefront</span>
          <LuSparkles className="size-3 text-primary" />
        </p>
      </div>

      {/* Form */}
      <LoginForm />

      {/* Google OAuth */}
      {/* <GoogleAuthButton label="Sign in with Google" /> */}

      {/* Register Link */}
      {/*
      <div className="mt-6 border-t border-border pt-4 text-center">
        <p className="text-xs text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-primary hover:underline"
          >
            Create storefront
          </Link>
        </p>
      </div>
      */}
    </div>
  );
}

export default LoginPage;
