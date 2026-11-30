import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(320, "Email addresses must be 320 characters or fewer.")
  .transform((email) => email.toLowerCase());

const passwordLengthSchema = z
  .string()
  .max(72, "Password must be 72 bytes or fewer.")
  .refine(
    (password) => new TextEncoder().encode(password).length <= 72,
    "Password must be 72 bytes or fewer.",
  );

export const passwordSchema = passwordLengthSchema
  .min(12, "Use at least 12 characters.");

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordLengthSchema.min(1, "Enter your password."),
});

export const registrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: emailSchema,
  password: passwordSchema,
});

export const registrationFormSchema = registrationSchema
  .extend({ confirmPassword: z.string() })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({ email: emailSchema });

const opaqueTokenSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{43}$/, "This link is invalid or has expired.");

export const verifyEmailSchema = z.object({ token: opaqueTokenSchema });

export const resetPasswordSchema = z.object({
  token: opaqueTokenSchema,
  password: passwordSchema,
});

export const resetPasswordFormSchema = resetPasswordSchema
  .extend({ confirmPassword: z.string() })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });
