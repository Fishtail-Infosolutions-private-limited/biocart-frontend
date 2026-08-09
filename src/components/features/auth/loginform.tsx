"use client";
import { login, LoginFormInputs, loginSchema } from "@/lib";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });
  const { mutate } = useMutation({ mutationFn: login });
  const router = useRouter();

  const onSubmit = (data: LoginFormInputs) => {
    mutate(data, {
      onSuccess: (response) => {
        const token = response.data.token;
        Cookies.set("auth_token", token, {
          expires: 7,
          secure: process.env.NODE_ENV === "production",
          sameSite: "Lax",
        });
        // redirect to the dashboard or admin page based on the user's role
        const role = response.data.user.role;
        const redirectPath = role === "admin" ? "/admin" : "/dashboard";
        // redirect
        router.push(redirectPath);
      },
      onError: (error) => {
        const message =
          error.message || "Login failed. Please try again.";
        toast.error(message);
      },
    });
  };

  return (
    <div className="w-full max-w-md space-y-6 ">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-foreground"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            className={`w-full px-4 py-2.5 rounded-lg border bg-background text-foreground focus:ring-2 focus:ring-primary/50 ${
              errors.email ? "border-destructive" : "border-input"
            }`}
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-foreground"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            className={`w-full px-4 py-2.5 rounded-lg border bg-background text-foreground focus:ring-2 focus:ring-primary/50 ${
              errors.password ? "border-destructive" : "border-input"
            }`}
            {...register("password")}
          />
          {errors.password && (
            <p className="mt-1 text-sm text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 rounded-lg bg-primary text-white hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 transition-colors duration-200"
        >
          {isSubmitting ? "Signing in…" : "Sign In"}
        </button>
      </form>
    </div>
  );
}

export default LoginForm;
