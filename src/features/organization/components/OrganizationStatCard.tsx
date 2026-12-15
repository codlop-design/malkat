import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

export default function OrganizationStatCard({
  title,
  icon: Icon,
  iconSrc,
  iconBadgeClassName,
  children,
  compact = false,
}: {
  title: string;
  icon: LucideIcon;
  iconSrc?: string;
  iconBadgeClassName?: string;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <article className={`min-w-0 rounded-xl border border-[#d7e1de] bg-white shadow-[0_1px_2px_rgba(24,29,28,0.02)] ${compact ? "p-3" : "p-4"}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-[#454f4d]">{title}</h2>
        <span className={`flex shrink-0 items-center justify-center text-[#25302e] ${iconBadgeClassName ?? `rounded-lg bg-[#dcefed] ${compact ? "size-8" : "size-9"}`}`}>
          {iconSrc ? <Image src={iconSrc} width={22} height={22} alt="" aria-hidden /> : <Icon size={19} strokeWidth={1.7} aria-hidden />}
        </span>
      </div>
      <div className={`${compact ? "mt-2" : "mt-3"} min-w-0 text-[#181d1c]`}>{children}</div>
    </article>
  );
}
