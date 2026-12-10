"use client";

import { ArrowLeft, BookOpen, GraduationCap, UsersRound } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import BookCard from "@/src/features/products/components/cards/BookCard";
import CourseCard from "@/src/features/products/components/cards/CourseCard";
import GuideCard from "@/src/features/products/components/cards/GuideCard";
import { PRODUCT_BUNDLE_META } from "@/src/features/products/components/bundle-products/productBundleMeta";
import type {
  ProductBundleDetails,
  ProductBundleProduct,
} from "@/src/features/products/types/bundleProduct";
import { motionViewport } from "@/src/lib/motion";

type HomeBundleProductsSectionProps = {
  bundles?: ProductBundleDetails[] | null;
};

export default function HomeBundleProductsSection({
  bundles,
}: HomeBundleProductsSectionProps) {
  if (!bundles?.length) {
    return null;
  }

  return (
    <section
      className="bg-gradient-to-b from-white via-[#F9FBFA] to-white py-12 md:py-16"
      dir="rtl"
    >
      <div className="container space-y-10 md:space-y-12">
        {bundles.map((bundle) => (
          <BundleShowcase
            key={`${bundle.productType}-${bundle.slug}`}
            bundle={bundle}
          />
        ))}
      </div>
    </section>
  );
}

function BundleShowcase({ bundle }: { bundle: ProductBundleDetails }) {
  const shouldReduceMotion = useReducedMotion();
  const meta = PRODUCT_BUNDLE_META[bundle.productType];
  const productsCount = bundle.productsCount ?? bundle.products.length;
  const hasAgeGroup = Boolean(bundle.ageGroup);

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={motionViewport}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="group/bundle grid overflow-hidden rounded-[28px] border border-[#E6ECEA] bg-white shadow-[0_16px_48px_rgba(14,63,58,0.08)] transition-shadow duration-300 hover:shadow-[0_24px_64px_rgba(14,63,58,0.13)] lg:grid-cols-[0.84fr_1.86fr]"
    >
      <aside className="group/aside relative min-h-[420px] overflow-hidden bg-[#0E3F3A] text-white lg:min-h-[540px]">
        <Image
          src={bundle.imageSrc}
          alt={bundle.title}
          fill
          className="object-cover object-top transition-transform duration-700 ease-out group-hover/bundle:scale-[1.03]"
          sizes="(max-width: 1024px) 100vw, 34vw"
          unoptimized={bundle.imageSrc.startsWith("http")}
        />
        <div
          className={`absolute inset-0 bg-linear-to-t ${meta.overlayClassName}`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-all duration-700 ease-out group-hover/aside:translate-x-[280%] group-hover/aside:opacity-100 motion-reduce:hidden"
        />

        <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 lg:p-9">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/15 bg-white/85 px-4 py-1.5 text-xs font-semibold text-primary shadow-[0_4px_14px_rgba(0,128,117,0.06)] backdrop-blur-xs sm:text-sm">
            <GraduationCap className="size-4 text-primary" strokeWidth={2} aria-hidden />
            <span>{meta.sideChip}</span>
          </span>

          <div className="mt-auto pt-8">
            <h2 className="max-w-sm text-3xl font-black leading-tight tracking-tight lg:text-[34px]">
              {bundle.title}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-7 text-white/85">
              {bundle.subtitle}
            </p>
            <div
              className={`mt-6 grid gap-3 ${
                hasAgeGroup ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              {hasAgeGroup ? (
                <Metric
                  icon={<UsersRound className="size-4 shrink-0" strokeWidth={1.8} />}
                  label={bundle.ageGroup ?? ""}
                  className={meta.ageClassName}
                />
              ) : null}
              <Metric
                icon={<BookOpen className="size-4 shrink-0" strokeWidth={1.8} />}
                label={meta.countLabel(productsCount)}
                className={meta.countClassName}
              />
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col bg-[#F7FAF9]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9EFED] bg-white px-5 py-4 sm:px-7 lg:px-8">
          <div className="min-w-0 text-right">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.chipClassName}`}
              >
                {meta.chip}
              </span>
              <p className="text-xs font-semibold text-primary">{meta.header}</p>
            </div>
            <h3 className="mt-1.5 truncate text-lg font-bold text-[#171717] sm:text-xl">
              {bundle.title}
            </h3>
          </div>

          <Link
            href="/bundle-products"
            className="group/link inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/20 bg-[#E8F6F4]/70 px-4 py-2 text-xs font-bold text-primary transition-all duration-200 hover:border-primary/40 hover:bg-[#E8F6F4] sm:text-sm"
          >
            <span>{meta.action}</span>
            <ArrowLeft
              className="size-4 transition-transform duration-200 group-hover/link:-translate-x-1"
              strokeWidth={2}
              aria-hidden
            />
          </Link>
        </div>

        <div className="relative flex flex-1 flex-col justify-center p-5 sm:p-6 lg:p-8">
          {bundle.products.length > 0 ? (
            <div className="-mx-5 overflow-x-auto overflow-y-hidden px-5 pb-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 [scrollbar-color:#008075_#E7ECEB] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-primary/45 hover:[&::-webkit-scrollbar-thumb]:bg-primary/75 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-[#E7ECEB]">
              <div className="flex w-max snap-x snap-mandatory items-stretch gap-5">
                {bundle.products.map((product) => (
                  <BundleProductItem
                    key={`${product.category}-${product.slug}`}
                    product={product}
                  />
                ))}
              </div>
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-[#D9E2E0] bg-white p-8 text-center text-sm text-[#717171]">
              {meta.empty}
            </p>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function Metric({
  icon,
  label,
  className,
}: {
  icon: ReactNode;
  label: string;
  className: string;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-2xl px-3.5 py-3 text-sm font-bold backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
    >
      {icon}
      <span className="min-w-0 truncate">{label}</span>
    </div>
  );
}

function BundleProductItem({ product }: { product: ProductBundleProduct }) {
  return (
    <div className="flex h-[430px] w-[250px] shrink-0 snap-start sm:w-[268px] lg:w-[280px] [&>article]:w-full">
      {product.category === "books" ? (
        <BookCard {...product} favouriteSyncMode="product" />
      ) : null}
      {product.category === "guides" ? (
        <GuideCard {...product} favouriteSyncMode="product" />
      ) : null}
      {product.category === "courses" ? (
        <CourseCard {...product} favouriteSyncMode="product" />
      ) : null}
    </div>
  );
}
