import { z } from "zod";

import { loginSchema } from "@/src/features/auth/schemas/loginSchema";
import { phoneLoginSchema } from "@/src/features/auth/schemas/phoneLoginSchema";

export const partnershipSchema = z
  .object({
    entityName: z.string().trim().min(2, "يجب أن يكون اسم الجهة حرفين فأكثر"),
    contactName: z.string().trim().min(2, "يجب أن يكون الاسم حرفين فأكثر"),
    jobTitle: z.string().trim().min(2, "يجب أن يكون المسمى الوظيفي حرفين فأكثر"),
    phone: phoneLoginSchema.shape.phone,
    email: loginSchema.shape.email,
    confirmEmail: z.string().trim().min(1, "تأكيد البريد الإلكتروني مطلوب"),
    entityType: z.string().trim().min(1, "يرجى اختيار نوع الجهة"),
    partnershipType: z.string().trim().min(1, "يرجى اختيار نوع الشراكة"),
    region: z.string().trim().min(1, "يرجى إدخال المنطقة").max(255, "المنطقة يجب ألا تتجاوز 255 حرفًا"),
    courseSlug: z.string().min(1, "يرجى اختيار برنامج"),
    teachersCount: z.coerce.number().int("أدخل عددًا صحيحًا").min(1, "العدد يجب أن يكون 1 على الأقل").max(10000, "الحد الأقصى 10000"),
    studentsCount: z.coerce.number().int("أدخل عددًا صحيحًا").min(1, "العدد يجب أن يكون 1 على الأقل").max(10000, "الحد الأقصى 10000"),
    aboutEntity: z
      .string()
      .trim()
      .min(20, "يجب أن يكون النبذة أكثر من 20 حرف")
      .max(2000, "يجب أن يكون النبذة أقل من 2000 حرف"),
    partnershipDetails: z
      .string()
      .trim()
      .min(20, "يجب أن يكون التفاصيل أكثر من 20 حرف")
        .max(2000, "يجب أن يكون التفاصيل أقل من 2000 حرف"),
  })
  .refine((data) => data.email === data.confirmEmail, {
    message: "يجب أن يكون البريد الإلكتروني متطابق",
    path: ["confirmEmail"],
  });

export type PartnershipFormValues = z.infer<typeof partnershipSchema>;
export type PartnershipFormInput = z.input<typeof partnershipSchema>;
