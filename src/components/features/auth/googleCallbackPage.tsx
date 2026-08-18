"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { axiosInstance } from "@/lib/api/config";
import { toast } from "sonner";
import { LuLoader, LuCircleX } from "react-icons/lu";
import Link from "next/link";

function GoogleCallbackInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get("token");
    const userParam = searchParams.get("user");
    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");

    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      return;
    }

    // 1. Direct token + user params passed in URL (from Laravel redirect)
    if (token && userParam) {
      try {
        const user = JSON.parse(decodeURIComponent(userParam));
        setAuth(user, token);
        toast.success("Welcome back!", {
          description: `Signed in as @${user.username || user.name}`,
        });

        const redirectPath = user.role === "admin" ? "/admin" : "/dashboard";
        router.replace(redirectPath);
      } catch {
        setError("Failed to process authentication payload.");
      }
      return;
    }

    // 2. OAuth 'code' param passed from Google redirect to Frontend
    if (code) {
      axiosInstance
        .get(`/auth/google/callback?${searchParams.toString()}`)
        .then((res) => {
          const payload = res.data?.data;
          const user = payload?.user;
          const authToken = payload?.token;

          if (user && authToken) {
            setAuth(user, authToken);
            toast.success("Login successful!", {
              description: res.data?.message || `Welcome, ${user.name}!`,
            });

            const redirectPath =
              user.role === "admin" ? "/admin" : "/dashboard";
            router.replace(redirectPath);
          } else {
            setError("Authentication response did not contain user token.");
          }
        })
        .catch((err) => {
          const msg =
            err.response?.data?.message ||
            "Google login failed. Please try again.";
          setError(msg);
        });
      return;
    }

    setError("No authorization code or token provided.");
  }, [searchParams, setAuth, router]);

  if (error) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <LuCircleX className="size-7 text-red-600 dark:text-red-400" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
            Google Authentication Failed
          </h1>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed max-w-xs">
            {error}
          </p>
        </div>
        <div className="mt-6">
          <Link
            href="/login"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90"
          >
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <LuLoader className="size-8 animate-spin text-primary" />
        <p className="text-sm font-semibold text-foreground">
          Authenticating with Google…
        </p>
        <p className="text-xs text-muted-foreground">
          Please wait while we verify your account and redirect you.
        </p>
      </div>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
          <div className="flex flex-col items-center gap-4 py-8">
            <LuLoader className="size-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading…</p>
          </div>
        </div>
      }
    >
      <GoogleCallbackInner />
    </Suspense>
  );
}
