import { z } from "zod";

import { loginSchema } from "./loginSchema";
import { phoneLoginSchema } from "./phoneLoginSchema";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "الاسم يجب ألا يقل عن 3 أحرف")
      .max(255, "الاسم طويل جدًا"),
    email: z.union([
      z.literal(""),
      loginSchema.shape.email.max(255, "البريد الإلكتروني طويل جدًا"),
    ]),
    phone: phoneLoginSchema.shape.phone,
    password: z
      .string()
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
        "كلمة المرور 8 أحرف على الأقل، وبها حرف كبير وصغير ورقم ورمز",
      ),
    confirmPassword: z.string().min(1, "تأكيد كلمة المرور مطلوب"),
    acceptedTerms: z.boolean().refine((v) => v === true, {
      message: "يجب الموافقة على الشروط والأحكام",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
