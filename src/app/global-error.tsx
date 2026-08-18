"use client";

import { useEffect } from "react";
import { LuTriangleAlert, LuRefreshCw } from "react-icons/lu";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("Global Root Error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-neutral-950 text-white font-sans p-4">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
            <LuTriangleAlert className="size-8" />
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">
            Critical Application Error
          </h1>

          <p className="mt-2 text-sm text-neutral-400">
            An unexpected root-level error occurred. Please click below to
            reload the application.
          </p>

          <div className="mt-6 flex justify-center">
            <button
              onClick={() => reset()}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-blue-500 active:scale-95 transition-all cursor-pointer"
            >
              <LuRefreshCw className="size-3.5" />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
