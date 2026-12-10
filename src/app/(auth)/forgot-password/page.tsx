import ForgotPasswordForm from "@/src/features/auth/components/ForgotPasswordForm";
import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "نسيت كلمة المرور",
};

export default function ForgotPasswordPage() {
  return (
    <div className="flex flex-col gap-6" dir="rtl">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-[#F4FAF9] px-4 py-2 text-sm font-semibold text-primary transition-all duration-200 hover:border-primary/35 hover:bg-[#E8F6F4]"
        >
          <Image
            src="/arrow-left-01-round.svg"
            alt="العودة للرئيسية"
            width={18}
            height={18}
          />
          <span>العودة للرئيسية</span>
        </Link>
      </div>

      <ForgotPasswordForm />
    </div>
  );
}
