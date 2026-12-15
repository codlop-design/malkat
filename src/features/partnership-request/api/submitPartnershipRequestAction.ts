"use server";

import { CONTENT_API_ENDPOINTS } from "@/src/constants/api";

import {
  partnershipSchema,
  type PartnershipFormValues,
} from "@/src/features/partnership-request/schemas/partnershipSchema";
import { postFormToApi } from "@/src/lib/postFormToApi";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type PartnershipRequestActionResult = {
  success: boolean;
  message: string;
};

export async function submitPartnershipRequestAction(
  values: PartnershipFormValues,
): Promise<PartnershipRequestActionResult> {
  const parsed = partnershipSchema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false,
      message: "يرجى التحقق من البيانات المدخلة",
    };
  }

  const data = parsed.data;
  const formData = new FormData();

  formData.append("organization_name", data.entityName);
  formData.append("responsible_name", data.contactName);
  formData.append("job_title", data.jobTitle);
  formData.append("phone_code", "966");
  formData.append("phone", data.phone);
  formData.append("email", data.email);
  formData.append("organization_type_id", data.entityType);
  formData.append("parternes_type_id", data.partnershipType);
  formData.append("region", data.region);
  formData.append("course_slugs[0]", data.courseSlug);
  formData.append("teachers_count", String(data.teachersCount));
  formData.append("students_count", String(data.studentsCount));
  formData.append("organization_about", data.aboutEntity);
  formData.append("partnership_details", data.partnershipDetails);

  return postFormToApi(
    `${API_URL}${CONTENT_API_ENDPOINTS.partnershipRequests}`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Language": "ar",
      },
      body: formData,
    },
    {
      successMessage: "تم إرسال طلب الشراكة بنجاح",
      fallbackErrorMessage: "تعذر إرسال الطلب، حاول مرة أخرى",
    },
  );
}
