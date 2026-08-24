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
          Welcome back to Bio<span className="text-primary">Cart</span>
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
