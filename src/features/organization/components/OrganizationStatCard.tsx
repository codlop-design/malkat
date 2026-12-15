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
    <article className={`min-w-0 rounded-3xl border border-[#E5EFED] bg-white shadow-xs ${compact ? "p-3" : "p-3 sm:p-5"}`}>
      <div className="flex items-start justify-between gap-2 sm:items-center sm:gap-3">
        <h2 className="min-w-0 break-words text-xs font-medium text-[#454f4d] sm:text-sm">{title}</h2>
        <span className={`flex shrink-0 items-center justify-center ${iconBadgeClassName ?? `rounded-lg bg-[#dcefed] text-[#25302e] ${compact ? "size-8" : "size-9"}`}`}>
          {iconSrc ? <Image src={iconSrc} width={22} height={22} alt="" aria-hidden /> : <Icon size={19} strokeWidth={1.7} aria-hidden />}
        </span>
      </div>
      <div className={`${compact ? "mt-2" : "mt-3"} min-w-0 text-[#181d1c]`}>{children}</div>
    </article>
  );
}
