"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Facebook, Instagram } from "lucide-react";
import { useState } from "react";

import { useSettings } from "@/src/features/settings";
import type { SiteSettingsSocialMedia } from "@/src/features/settings/types";

type FooterLink = { label: string; href: string };

type FooterColumn = {
  title: string;
  links: FooterLink[];
};

const quickLinks: FooterLink[] = [
  { label: "الرئيسية", href: "/" },
  { label: "من نحن", href: "/about" },
  { label: "المنتجات", href: "/bundle-products" },
  { label: "الفعاليات", href: "/news" },
  { label: "تواصل معنا", href: "/contact" },
];

const supportLinks: FooterLink[] = [
  { label: "سجل اهتمامك", href: "/register-your-interest" },
  { label: "اطلب خدمة", href: "/request-service" },
  { label: "اطلب شراكة", href: "/request-partnership" },
  { label: "تواصل معنا", href: "/contact" },
];

const learningLinks: FooterLink[] = [
  { label: "الكتب", href: "/products" },
  { label: "الأنشطة والتدريبات", href: "/products" },
  { label: "البرامج", href: "/products" },
  { label: "الفعاليات", href: "/news" },
];

const legalLinks: FooterLink[] = [
  { label: "الشروط والأحكام", href: "/terms-conditions" },
  { label: "سياسة الخصوصية", href: "/privacy-policy" },
  { label: "خريطة الموقع", href: "/sitemap" },
];

const columns: FooterColumn[] = [
  { title: "روابط سريعة", links: quickLinks },
  { title: "المحتوى التعليمي", links: learningLinks },
  { title: "الدعم", links: supportLinks },
];

type SocialLink = {
  label: string;
  href: string;
  icon:
    | typeof Instagram
    | typeof Facebook
    | typeof TikTokIcon
    | typeof XIcon;
};

function buildSocialLinks(social?: SiteSettingsSocialMedia): SocialLink[] {
  if (!social) return [];

  return [
    { label: "Instagram", href: social.instagram, icon: Instagram },
    { label: "Facebook", href: social.facebook, icon: Facebook },
    { label: "X", href: social.x, icon: XIcon },
    { label: "TikTok", href: social.tiktok, icon: TikTokIcon },
  ].filter((link) => link.href);
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.77 1.52V6.76a4.85 4.85 0 0 1-1-.07z" />
    </svg>
  );
}

function FooterColumnBlock({ title, links }: FooterColumn) {
  const [open, setOpen] = useState(false);
  const panelId = `footer-panel-${title.replace(/\s+/g, "-")}`;

  return (
    <div className="border-b border-white/20 min-[576px]:border-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center justify-between py-4 text-right min-[576px]:pointer-events-none min-[576px]:cursor-default min-[576px]:py-0"
      >
        <div className="flex flex-col items-start gap-2">
          <h3 className="text-base font-bold text-white">{title}</h3>
          <span
            aria-hidden
            className="hidden h-0.5 w-8 rounded-full bg-white/70 min-[576px]:block"
          />
        </div>
        <ChevronDown
          className={`size-5 shrink-0 text-white/80 transition-transform duration-300 min-[576px]:hidden ${
            open ? "rotate-180 text-white" : ""
          }`}
          aria-hidden
        />
      </button>

      <ul
        id={panelId}
        className={`flex-col gap-3 min-[576px]:mt-5 min-[576px]:flex ${
          open ? "mt-1 flex pb-5" : "hidden min-[576px]:flex"
        }`}
      >
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              className="inline-flex items-center text-xs font-medium text-white/85 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const settings = useSettings();
  const logoSrc = settings?.logo ?? "/logo.png";
  const siteTitle = settings?.title?.trim() || "منصة التعلم";
  const description =
    settings?.description ??
    "منصة التعلم العربية الأولى. نمكن المتعلمين في كل مكان من الوصول لأفضل التعليم.";
  const socialLinks = buildSocialLinks(settings?.social_media);

  return (
    <footer className="overflow-hidden bg-[#008075] pt-8 text-white">
      <div className="container">
        <div className="grid grid-cols-1 gap-0 min-[576px]:grid-cols-2 min-[576px]:gap-6 lg:grid-cols-4 lg:gap-10">
          <div className="mb-8 flex flex-col items-center gap-4 text-center min-[576px]:col-span-2 min-[992px]:col-span-1 min-[992px]:mb-0">
            <Link
              href="/"
              className="inline-flex w-fit transition-opacity hover:opacity-90"
            >
              <Image
                src={logoSrc}
                alt={siteTitle}
                width={160}
                height={48}
                className="h-10 w-auto object-contain brightness-0 invert"
              />
            </Link>

            <p className="max-w-sm text-xs leading-5 text-white/85">
              {description}
            </p>

            {socialLinks.length > 0 ? (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {socialLinks.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded-full bg-white text-primary transition-colors hover:bg-white/90"
                  >
                    {Icon === TikTokIcon || Icon === XIcon ? (
                      <Icon className="size-4.5" />
                    ) : (
                      <Icon className="size-4.5" strokeWidth={1.85} />
                    )}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {columns.map((column) => (
            <FooterColumnBlock key={column.title} {...column} />
          ))}
        </div>

        <div className="min-[576px]:mt-6 border-t border-white/40 py-5">
          <div className="flex flex-col items-center gap-3 text-center text-xs text-white/90">
            <nav aria-label="روابط قانونية" className="flex flex-wrap items-center justify-center gap-3">
                {legalLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="transition-colors hover:text-white">
                    {link.label}
                  </Link>
                ))}
            </nav>
            <p>جميع الحقوق محفوظة لدى {siteTitle} @{new Date().getFullYear()}.</p>
           <p className="text-sm text-[#454545]">
              صنع بكل حب <span className="text-red-600">❤</span> لدي شركة{" "}
              <a
                href="https://codlop.sa"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-red-600 transition-opacity hover:opacity-80"
              >
                Codlop
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
