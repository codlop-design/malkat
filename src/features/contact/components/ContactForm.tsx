"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowLeft, ChevronsLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { InputField } from "@/src/components/InputField";
import BookLoader from "@/src/components/BookLoader";
import PhoneInput from "@/src/components/PhoneInput";
import { SelectField } from "@/src/components/SelectField";
import { SubmitButton } from "@/src/components/SubmitButton";
import { submitContactAction } from "@/src/features/contact/api/submitContactAction";
import { submitFormWithNetworkCheck } from "@/src/lib/submitFormWithNetworkCheck";
import {
  contactSchema,
  type ContactFormValues,
} from "@/src/features/contact/schemas/contactSchema";
import type { ContactType } from "@/src/features/contact/types";
import { mapLookupOptions } from "@/src/features/register-interest/lib/mapLookupOptions";
import type { LookupOption } from "@/src/features/register-interest/types";

const defaultValues: ContactFormValues = {
  full_name: "",
  email: "",
  phone: "",
  contact_type: "",
  organization_type_id: "",
  message: "",
};

const textareaClassName =
  "w-full resize-none rounded-xl border border-[#E5E5E5] p-3 text-sm outline-none transition-colors focus:border-primary disabled:cursor-not-allowed disabled:opacity-60";

type ContactFormProps = {
  contactTypes: ContactType[];
  organizationTypes: LookupOption[];
  variant?: "home" | "page";
};

export default function ContactForm({
  contactTypes,
  organizationTypes,
  variant = "home",
}: ContactFormProps) {
  const shouldReduceMotion = useReducedMotion();
  const isPage = variant === "page";
  const messageId = isPage ? "contact-page-message" : "contact-home-message";

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isValid },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues,
    mode: "onChange",
  });

  const zoneRef = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.6 });
  const smoothY = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.6 });

  const canRepel = !isValid && !isSubmitting && !shouldReduceMotion;

  useEffect(() => {
    if (!canRepel) {
      rawX.set(0);
      rawY.set(0);
    }
  }, [canRepel, rawX, rawY]);

  function handleZonePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!canRepel || !zoneRef.current) return;

    const zoneRect = zoneRef.current.getBoundingClientRect();
    const restCenterX = isPage
      ? zoneRect.right - Math.min(110, zoneRect.width / 2)
      : zoneRect.left + zoneRect.width / 2;
    const restCenterY = zoneRect.top + zoneRect.height / 2;

    const dx = restCenterX + rawX.get() - event.clientX;
    const dy = restCenterY + rawY.get() - event.clientY;
    const distance = Math.hypot(dx, dy);
    const radius = isPage ? 165 : 130;

    if (distance >= radius) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const force = (radius - distance) / radius;
    const nx = distance > 1 ? dx / distance : -1;
    const ny = distance > 1 ? dy / distance : -0.4;

    const maxX = isPage ? Math.min(180, Math.max(40, zoneRect.width - 230)) : 26;
    const maxY = 28;

    const nextX = isPage
      ? Math.max(-maxX, Math.min(16, nx * force * 190))
      : Math.max(-maxX, Math.min(maxX, nx * force * 42));
    const nextY = Math.max(-maxY, Math.min(maxY, ny * force * 44));

    rawX.set(nextX);
    rawY.set(nextY);
  }

  function handleZonePointerLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  async function onSubmit(values: ContactFormValues) {
    const result = await submitFormWithNetworkCheck(() =>
      submitContactAction(values),
    );

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    reset(defaultValues);
  }

  const typeOptions = contactTypes.map((type) => ({
    value: type.key,
    label: type.label,
  }));

  const organizationTypeOptions = mapLookupOptions(organizationTypes);

  const fields = (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <InputField
          label={isPage ? "الاسم *" : "الاسم الكامل *"}
          type="text"
          placeholder={isPage ? "ادخل الاسم" : "اسمك الكريم"}
          disabled={isSubmitting}
          error={errors.full_name?.message}
          {...register("full_name")}
        />

        {isPage ? (
          <PhoneInput
            label="رقم الجوال *"
            placeholder="5*******"
            disabled={isSubmitting}
            error={errors.phone?.message}
            {...register("phone")}
          />
        ) : (
          <InputField
            label="البريد الإلكتروني *"
            type="email"
            placeholder="example@email.com"
            dir="ltr"
            disabled={isSubmitting}
            error={errors.email?.message}
            {...register("email")}
          />
        )}
      </div>

      {isPage ? (
        <InputField
          label="البريد الإلكتروني *"
          type="email"
          placeholder="ادخل بريدك الإلكتروني"
          disabled={isSubmitting}
          error={errors.email?.message}
          {...register("email")}
        />
      ) : (
        <PhoneInput
          label="رقم الجوال *"
          placeholder="5*******"
          disabled={isSubmitting}
          error={errors.phone?.message}
          {...register("phone")}
        />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Controller
          name="contact_type"
          control={control}
          render={({ field }) => (
            <SelectField
              label="نوع التواصل *"
              placeholder="اختر نوع التواصل"
              options={typeOptions}
              value={field.value}
              onValueChange={field.onChange}
              disabled={isSubmitting || typeOptions.length === 0}
              error={errors.contact_type?.message}
            />
          )}
        />

        <Controller
          name="organization_type_id"
          control={control}
          render={({ field }) => (
            <SelectField
              label="نوع الجهة *"
              placeholder="اختر نوع الجهة"
              options={organizationTypeOptions}
              value={field.value}
              onValueChange={field.onChange}
              disabled={isSubmitting || organizationTypeOptions.length === 0}
              error={errors.organization_type_id?.message}
            />
          )}
        />
      </div>

      <div>
        <label
          htmlFor={messageId}
          className="mb-2 block text-sm font-medium text-black"
        >
          {isPage ? (
            "محتوى الرسالة *"
          ) : (
            <>
              رسالتك <span className="text-red-500">*</span>
            </>
          )}
        </label>
        <textarea
          id={messageId}
          rows={isPage ? 5 : 6}
          placeholder={
            isPage
              ? "اكتب رسالتك هنا..."
              : "أخبرنا عن طفلك، مؤسستك، أو أي استفسار تريد..."
          }
          disabled={isSubmitting}
          className={`${textareaClassName} ${
            isPage
              ? "min-h-[140px] bg-white text-[#171717] placeholder:text-[#717171]"
              : "bg-white text-black placeholder:text-[#9CA3AF]"
          } ${errors.message ? " border-red-600" : ""}`}
          aria-invalid={errors.message ? true : undefined}
          {...register("message")}
        />
        {errors.message ? (
          <p className="mt-1.5 text-sm text-red-600">
            {errors.message.message}
          </p>
        ) : null}
      </div>

      {isPage ? (
        <div
          ref={zoneRef}
          onPointerMove={handleZonePointerMove}
          onPointerLeave={handleZonePointerLeave}
          className="flex justify-start py-2"
        >
          <motion.div
            className="w-full sm:w-auto"
            style={canRepel ? { x: smoothX, y: smoothY } : undefined}
            whileHover={
              !canRepel && !shouldReduceMotion && !isSubmitting
                ? { scale: 1.03, y: -2 }
                : undefined
            }
            whileTap={
              !canRepel && !shouldReduceMotion && !isSubmitting
                ? { scale: 0.97 }
                : undefined
            }
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
          >
            <SubmitButton
              loading={isSubmitting}
              className="group relative mt-0! h-13! w-full overflow-hidden rounded-full! bg-primary bg-linear-to-l from-[#008075] to-[#006B62] px-8 text-base font-bold shadow-[0_10px_24px_rgba(0,128,117,0.26)] transition-shadow duration-200 hover:shadow-[0_14px_32px_rgba(0,128,117,0.36)] sm:w-[220px]"
            >
              {!shouldReduceMotion && !isSubmitting && (
                <motion.span
                  aria-hidden
                  initial={{ x: "-120%" }}
                  animate={{ x: ["-120%", "220%"] }}
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    repeatDelay: 4,
                    ease: "easeInOut",
                  }}
                  className="pointer-events-none absolute inset-y-0 start-0 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/25 to-transparent"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2.5">
                <span>{isSubmitting ? "جاري الإرسال..." : "إرسال الرسالة"}</span>
                {!isSubmitting ? (
                  <ArrowLeft
                    className="size-4.5 transition-transform duration-200 group-hover:-translate-x-1"
                    strokeWidth={2}
                    aria-hidden
                  />
                ) : null}
              </span>
            </SubmitButton>
          </motion.div>
        </div>
      ) : (
        <div
          ref={zoneRef}
          onPointerMove={handleZonePointerMove}
          onPointerLeave={handleZonePointerLeave}
          className="py-2"
        >
          <motion.button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            style={canRepel ? { x: smoothX, y: smoothY } : undefined}
            whileHover={
              !canRepel && !shouldReduceMotion && !isSubmitting
                ? { scale: 1.02, y: -2 }
                : undefined
            }
            whileTap={
              !canRepel && !shouldReduceMotion && !isSubmitting
                ? { scale: 0.98 }
                : undefined
            }
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-primary bg-linear-to-l from-[#008075] to-[#006B62] py-3.5 text-base font-bold text-white shadow-[0_10px_24px_rgba(0,128,117,0.24)] transition-shadow duration-200 hover:shadow-[0_14px_30px_rgba(0,128,117,0.34)] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {!shouldReduceMotion && !isSubmitting && (
              <motion.span
                aria-hidden
                initial={{ x: "-120%" }}
                animate={{ x: ["-120%", "220%"] }}
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  repeatDelay: 4,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute inset-y-0 start-0 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/25 to-transparent"
              />
            )}
            <span className="relative z-10">
              {isSubmitting ? "جاري الإرسال..." : "إرسال الرسالة"}
            </span>
            <span className="relative z-10 flex size-8 items-center justify-center rounded-full bg-white/20">
              {isSubmitting ? (
                <BookLoader size="xs" tone="inverse" label="جارٍ الإرسال" showLabel={false} />
              ) : (
                <ChevronsLeft
                  className="size-4 transition-transform duration-200 group-hover:-translate-x-1"
                  strokeWidth={2.5}
                  aria-hidden
                />
              )}
            </span>
          </motion.button>
        </div>
      )}
    </>
  );

  if (isPage) {
    return (
      <div
        className="relative overflow-hidden rounded-[26px] bg-linear-to-b from-[#F4FAF9]/85 via-white to-[#FAFDFC] p-6 md:p-8"
        dir="rtl"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -end-20 size-56 rounded-full bg-primary/8 blur-3xl"
        />

        <div className="relative z-10 space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-[#171717] md:text-2xl">
            نموذج التواصل
          </h2>
          <span
            aria-hidden
            className="block h-1 w-12 rounded-full bg-linear-to-l from-primary to-primary/40"
          />
          <p className="pt-1 text-sm leading-relaxed text-[#525252] md:text-base">
            أرسل لنا رسالتك وسنعاود التواصل معك في أقرب وقت.
          </p>
        </div>

        <form
          className="relative z-10 mt-6 flex flex-col gap-5"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          {fields}
        </form>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5 rounded-[24px] border border-[#E5ECEA] bg-linear-to-b from-[#FAFDFC] to-white p-6 shadow-[0_14px_40px_rgba(14,63,58,0.07)] md:p-8"
    >
      {fields}
    </form>
  );
}
