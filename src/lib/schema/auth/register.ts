import { z } from "zod";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Full name is required")
      .regex(
        /^[A-Za-zÀ-ÿ\s]+$/,
        "Full name can only contain letters and spaces (no numbers or special characters)"
      )
      .refine(
        (val) => {
          const words = val.trim().split(/\s+/).filter(Boolean);
          return words.length >= 2;
        },
        {
          message: "Please enter your full name (minimum 2 words)",
        }
      )
      .refine(
        (val) => {
          const words = val.trim().split(/\s+/).filter(Boolean);
          return words.length <= 4;
        },
        {
          message: "Full name cannot exceed 4 words",
        }
      ),
    email: z
      .string()
      .trim()
      .min(1, "Email address is required")
      .email("Please enter a valid email address")
      .regex(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Please enter a valid email address"
      ),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(
        /[^A-Za-z0-9]/,
        "Password must contain at least one special character"
      ),
    password_confirmation: z
      .string()
      .min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
  });

export type RegisterFormInputs = z.infer<typeof registerSchema>;
