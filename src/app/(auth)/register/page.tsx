import RegisterForm from "@/src/features/auth/components/RegisterForm";
import Image from "next/image";
import Link from "next/link";

export default function page() {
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

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            أهلا بك فى أزر
          </h1>
          <p className="text-sm text-[#525252] sm:text-base">
            مرحباً، يرجى إدخال تفاصيل الدخول الخاصة بك.
          </p>
        </div>

        <RegisterForm />
      </div>
    </div>
  );
}
