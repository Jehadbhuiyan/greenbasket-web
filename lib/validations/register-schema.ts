
import { z } from "zod";

export const registerSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(2, "Name must be at least 2 characters"),

        email: z
            .string()
            .trim()
            .email("Please enter a valid email address"),

        password: z
            .string()
            .min(6, "Password must be at least 6 characters")
            .regex(/[A-Z]/, "Password must contain an uppercase letter")
            .regex(/[a-z]/, "Password must contain a lowercase letter"),

        confirmPassword: z
            .string()
            .min(1, "Please confirm your password"),

        role: z.enum(["CUSTOMER", "STORE_MANAGER"]),

        image: z
            .instanceof(File, { message: "Please select a profile image" })
            .refine(
                (file) => file.size <= 5 * 1024 * 1024,
                "Image must be smaller than 5MB",
            )
            .refine(
                (file) => file.type.startsWith("image/"),
                "Please select a valid image file",
            )
            .optional(),

        storeName: z.string().optional(),
        phone: z.string().optional(),
        location: z.string().optional(),
    })
    .refine(
        (data) => data.password === data.confirmPassword,
        {
            message: "Passwords do not match",
            path: ["confirmPassword"],
        },
    )
    .refine(
        (data) => {
            if (data.role === "STORE_MANAGER") {
                return Boolean(data.storeName?.trim());
            }

            return true;
        },
        {
            message: "Store name is required",
            path: ["storeName"],
        },
    )
    .refine(
        (data) => {
            if (data.role === "STORE_MANAGER") {
                return Boolean(data.phone?.trim());
            }

            return true;
        },
        {
            message: "Phone number is required",
            path: ["phone"],
        },
    )
    .refine(
        (data) => {
            if (data.role === "STORE_MANAGER") {
                return Boolean(data.location?.trim());
            }

            return true;
        },
        {
            message: "Store location is required",
            path: ["location"],
        },
    );

export type RegisterFormValues = z.infer<typeof registerSchema>;
