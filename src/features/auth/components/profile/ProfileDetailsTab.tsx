"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { InputField } from "@/src/components/InputField";
import PhoneInput from "@/src/components/PhoneInput";
import BookLoader from "@/src/components/BookLoader";
import { Button } from "@/src/components/ui/button";
import type { AuthUser } from "@/src/features/auth/types";
import { updateProfile } from "@/src/features/auth/api/updateProfileClient";
import {
  createUpdateProfileSchema,
  type UpdateProfileFormValues,
} from "@/src/features/auth/schemas/updateProfileSchema";

const profileActionButtonClass = "h-12 min-w-0 flex-1 rounded-xl bg-[#00655c] px-3 text-sm font-medium text-white shadow-[0px_2px_4px_0px_#006C3540] hover:bg-[#00655c] disabled:opacity-70 sm:flex-none sm:w-[211px]";

type ProfileDetailsTabProps = {
  user: AuthUser;
  onUserUpdated?: (user: AuthUser) => void;
  onRequestPasswordChange?: () => void;
};

export default function ProfileDetailsTab({
  user,
  onUserUpdated,
  onRequestPasswordChange,
}: ProfileDetailsTabProps) {
  const isSocialLogin = user.has_password === false;
  const profileSchema = createUpdateProfileSchema(!isSocialLogin);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone,
      email: user.email,
    },
  });

  useEffect(() => {
    reset({ name: user.name, phone: user.phone, email: user.email });
  }, [user.name, user.phone, user.email, reset]);

  async function onSubmit(values: UpdateProfileFormValues) {
    const result = await updateProfile({
      name: values.name,
      phone_code: user.phone_code || "966",
      phone: values.phone,
      email: isSocialLogin ? user.email : values.email,
    });

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);

    // If backend returned updated user, prefer it; otherwise fall back to optimistic merge.
    const nextUser =
      (result.user ? { ...user, ...result.user } : undefined) ??
      ({
        ...user,
        name: values.name,
        phone: values.phone,
        email: values.email,
        full_phone: `+${user.phone_code || "966"}${values.phone}`,
      } satisfies AuthUser);

    onUserUpdated?.(nextUser);
    reset({ name: nextUser.name, phone: nextUser.phone, email: nextUser.email });
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold leading-[33px] text-[#181d1c]">
          المعلومات الشخصية
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="profile-details-form space-y-4"
        noValidate
      >
        <div className="grid gap-4 md:grid-cols-2">
          <InputField
            label="الاسم الكامل"
            placeholder="ادخل الاسم"
            error={errors.name?.message}
            disabled={isSubmitting}
            {...register("name")}
          />
          <PhoneInput
            label={isSocialLogin ? "رقم الجوال (اختياري)" : "رقم الجوال"}
            placeholder="ادخل رقم الجوال"
            error={errors.phone?.message}
            disabled={isSubmitting}
            {...register("phone")}
          />
        </div>

        <InputField
          label="البريد الإلكتروني"
          type="email"
          placeholder="ادخل البريد الإلكتروني"
          error={errors.email?.message}
          disabled={isSubmitting}
          readOnly={isSocialLogin}
          {...register("email")}
        />

        <div className="flex flex-row items-center gap-3">
          <Button type="submit" disabled={!isDirty || isSubmitting} className={profileActionButtonClass}>
            {isSubmitting ? <BookLoader size="xs" tone="inverse" label="جارٍ الحفظ" showLabel={false} /> : null}
            حفظ البيانات
          </Button>
          {onRequestPasswordChange ? <Button
            type="button"
            onClick={onRequestPasswordChange}
            className={profileActionButtonClass}
          >
            تغيير كلمة المرور
          </Button> : null}
        </div>
      </form>
    </>
  );
}

