import LoginForm from "@/src/features/auth/components/LoginForm";
import { ArrowRight, Building2, GraduationCap, UserCheck } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "تسجيل الدخول",
};

const LOGIN_ROLES = [
  { label: "طالب", icon: GraduationCap },
  { label: "معلم", icon: UserCheck },
  { label: "جهة", icon: Building2 },
] as const;

export default function LoginPage() {
  return (
    <div className="flex flex-col gap-6" dir="rtl">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-full border border-primary/15 bg-[#F4FAF9] px-4 py-2 text-sm font-semibold text-primary transition-all duration-200 hover:border-primary/35 hover:bg-[#E8F6F4]"
        >
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            strokeWidth={2}
            aria-hidden
          />
          <span>العودة للرئيسية</span>
        </Link>
      </div>

      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
          مرحباً بعودتك
        </h1>
        
      </div>

      <div className="rounded-2xl border border-primary/15 bg-[#F7FAF9] p-3.5">
        <p className="mb-2.5 text-center text-xs font-semibold text-[#525252]">
          يمكنك تسجيل الدخول عبر حساب:
        </p>
        <div className="grid grid-cols-3 gap-2">
          {LOGIN_ROLES.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-primary/15 bg-white px-2.5 py-2 text-xs font-bold text-primary shadow-[0_2px_8px_rgba(0,128,117,0.05)] sm:gap-2 sm:text-sm"
            >
              <Icon className="size-4 shrink-0" strokeWidth={2} aria-hidden />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <LoginForm />
    </div>
  );
}
