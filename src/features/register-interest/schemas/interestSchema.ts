import { z } from "zod";

import { loginSchema } from "@/src/features/auth/schemas/loginSchema";
import { phoneLoginSchema } from "@/src/features/auth/schemas/phoneLoginSchema";

const sharedFields = {
  name: z.string().trim().min(3, "الاسم يجب أن يكون 3 أحرف على الأقل").max(255, "الاسم يجب ألا يتجاوز 255 حرفًا"),
  phone: phoneLoginSchema.shape.phone,
  email: loginSchema.shape.email.max(255, "البريد الإلكتروني يجب ألا يتجاوز 255 حرفًا"),
  message: z
    .string()
    .trim()
    .min(5, "الرسالة يجب أن تكون 5 أحرف على الأقل")
    .max(5000, "الرسالة يجب ألا تتجاوز 5000 حرف"),
};

export const interestOrganizationSchema = z.object({
  interested_applicant_types: z.literal("organization"),
  organization_type_id: z.string().min(1, "يرجى اختيار نوع الجهة"),
  parternes_type_id: z.string().min(1, "يرجى اختيار نوع الشراكة"),
  region: z.string().trim().min(1, "يرجى إدخال المنطقة").max(255, "المنطقة يجب ألا تتجاوز 255 حرفًا"),
  course_slugs: z.array(z.string().min(1)).min(1, "يرجى اختيار برنامج واحد على الأقل"),
  teachers_count: z.coerce.number().int("أدخل عددًا صحيحًا").min(1, "العدد يجب أن يكون 1 على الأقل").max(10000, "الحد الأقصى 10000"),
  students_count: z.coerce.number().int("أدخل عددًا صحيحًا").min(1, "العدد يجب أن يكون 1 على الأقل").max(10000, "الحد الأقصى 10000"),
  ...sharedFields,
});

export const interestIndividualSchema = z.object({
  interested_applicant_types: z.literal("individual"),
  ...sharedFields,
});

export const interestSchema = z.discriminatedUnion("interested_applicant_types", [
  interestOrganizationSchema,
  interestIndividualSchema,
]);

export type InterestFormValues = z.infer<typeof interestSchema>;
