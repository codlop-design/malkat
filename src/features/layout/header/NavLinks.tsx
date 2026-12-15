"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

export type NavLinkHref =
  | "/"
  | "/organization/dashboard"
  | "/about"
  | "/bundle-products"
  | "/services"
  | "/news"
  | "/contact";

export const navLinks: { label: string; href: NavLinkHref }[] = [
  { label: "الرئيسية", href: "/" },
  { label: "من نحن", href: "/about" },
  { label: "المنتجات", href: "/bundle-products" },
  { label: "الخدمات", href: "/services" },
  { label: "الفعاليات", href: "/news" },
  { label: "تواصل معنا", href: "/contact" },
];

function NavIcon({ href, active }: { href: NavLinkHref; active: boolean }) {
  const fill = active ? "currentColor" : "none";
  const innerStroke = active ? "#E8F6F4" : "currentColor";

  const baseProps = {
    viewBox: "0 0 24 24",
    fill: "none" as const,
    className:
      "size-[22px] shrink-0 transition-transform duration-200 group-hover:scale-105",
    "aria-hidden": true as const,
  };

  switch (href) {
    case "/":
    case "/organization/dashboard":
      return (
        <svg {...baseProps}>
          <path
            d="M3 10.5 12 3l9 7.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8.5Z"
            fill={fill}
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6"
            stroke={innerStroke}
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "/about":
      return (
        <svg {...baseProps}>
          <circle
            cx="12"
            cy="12"
            r="9"
            fill={fill}
            stroke="currentColor"
            strokeWidth={1.75}
          />
          <path
            d="M12 16v-4M12 8h.01"
            stroke={innerStroke}
            strokeWidth={active ? 2 : 1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "/bundle-products":
      return (
        <svg {...baseProps}>
          <path
            d="M6 7h12l1 13H5L6 7Z"
            fill={fill}
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 7V6a3 3 0 0 1 6 0v1"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "/services":
      return (
        <svg {...baseProps}>
          <path
            d="M9.5 3.5 11 8l4.5 1.5L11 11l-1.5 4.5L8 11 3.5 9.5 8 8l1.5-4.5Z"
            fill={fill}
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 13l.75 2.25L21 16l-2.25.75L18 19l-.75-2.25L15 16l2.25-.75L18 13Z"
            fill={fill}
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "/news":
      return (
        <svg {...baseProps}>
          <rect
            x="3"
            y="4.5"
            width="18"
            height="16.5"
            rx="2.5"
            fill={fill}
            stroke="currentColor"
            strokeWidth={1.75}
          />
          <path
            d="M8 2.5v2M16 2.5v2"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
          />
          <path
            d="M3 9.5h18"
            stroke={innerStroke}
            strokeWidth={1.75}
            strokeLinecap="round"
          />
        </svg>
      );

    case "/contact":
      return (
        <svg {...baseProps}>
          <path
            d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"
            fill={fill}
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

type NavLinksProps = {
  pathname: string;
  className?: string;
  onNavigate?: () => void;
  variant?: "desktop" | "mobile";
};

const mobileNavContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.1,
    },
  },
};

const mobileNavItem = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function NavLinks({
  pathname,
  className,
  onNavigate,
  variant = "desktop",
}: NavLinksProps) {
  const shouldReduceMotion = useReducedMotion();
  const links = navLinks;

  if (variant === "mobile") {
    return (
      <motion.nav
        className={className}
        initial={shouldReduceMotion ? "visible" : "hidden"}
        animate="visible"
        variants={mobileNavContainer}
      >
        {links.map((link) => {
          const isActive = isActivePath(pathname, link.href);

          return (
            <motion.div key={link.href} variants={mobileNavItem}>
              <Link
                href={link.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-xl px-4 py-3.5 text-base transition-colors active:scale-[0.98] ${
                  isActive
                    ? "bg-[#E8F6F4] font-bold text-primary"
                    : "font-medium text-[#454545] hover:bg-[#FAFAFA]"
                }`}
              >
                <NavIcon href={link.href} active={isActive} />
                <span>{link.label}</span>
                {isActive ? (
                  <span
                    className="ms-auto size-2.5 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                    aria-hidden
                  />
                ) : null}
              </Link>
            </motion.div>
          );
        })}
      </motion.nav>
    );
  }

  return (
    <nav className={className}>
      {links.map((link) => {
        const isActive = isActivePath(pathname, link.href);

        return (
          <Link
            href={link.href}
            key={link.href}
            onClick={onNavigate}
            className={`group relative rounded-full px-3.5 py-2 text-[15px] whitespace-nowrap transition-colors duration-200 ${
              isActive
                ? "font-bold text-primary"
                : "font-medium text-[#454545] hover:bg-[#F5F7F7] hover:text-primary"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {isActive && (
              <motion.span
                layoutId="header-nav-active-pill"
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 32 }
                }
                className="absolute inset-0 -z-10 rounded-full bg-[#E8F6F4]"
              />
            )}
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
