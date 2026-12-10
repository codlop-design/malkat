"use client";

import {
  ArrowLeft,
  BookOpen,
  FileText,
  GraduationCap,
  Sparkles,
  UsersRound,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import ProductBundleModal from "@/src/features/products/components/bundle-products/ProductBundleModal";
import { PRODUCT_BUNDLE_META } from "@/src/features/products/components/bundle-products/productBundleMeta";
import type { ProductBundleDetails } from "@/src/features/products/types/bundleProduct";

type ProductBundleCardProps = {
  bundle: ProductBundleDetails;
};

export default function ProductBundleCard({ bundle }: ProductBundleCardProps) {
  const [open, setOpen] = useState(false);
  const meta = PRODUCT_BUNDLE_META[bundle.productType];
  const productsCount = bundle.productsCount;
  const displayCount = productsCount ?? bundle.products.length;
  const hasProducts = productsCount == null ? true : productsCount > 0;
  const hasAgeGroup = Boolean(bundle.ageGroup);

  function handleOpen() {
    if (!hasProducts) return;
    setOpen(true);
  }

  return (
    <>
      <article
        className={`group relative flex h-full min-h-[410px] flex-col overflow-hidden rounded-[24px] border border-white/12 bg-[#0E3F3A] text-white shadow-[0_18px_46px_rgba(14,63,58,0.22)] transition-all duration-300 ${
          hasProducts
            ? "hover:-translate-y-1.5 hover:border-white/25 hover:shadow-[0_26px_60px_rgba(14,63,58,0.32)]"
            : "cursor-not-allowed opacity-55 grayscale"
        }`}
      >
        {hasProducts ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-white/18 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[280%] group-hover:opacity-100 motion-reduce:hidden"
          />
        ) : null}

        <button
          type="button"
          onClick={handleOpen}
          disabled={!hasProducts}
          className={`absolute inset-0 z-10 rounded-[24px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            hasProducts ? "cursor-pointer" : "cursor-not-allowed"
          }`}
          aria-label={bundle.title}
          aria-disabled={!hasProducts}
        />

        <div className="relative h-56 shrink-0 overflow-hidden bg-[#0E3F3A]">
          <Image
            src={bundle.imageSrc}
            alt=""
            fill
            className="object-cover object-top"
            sizes="(min-width: 1024px) 31vw, (min-width: 768px) 45vw, 92vw"
            unoptimized={bundle.imageSrc.startsWith("http")}
          />
          <div
            className={`absolute -inset-px bg-linear-to-t ${meta.overlayClassName}`}
          />
          <div className="pointer-events-none absolute -inset-px bg-linear-to-t from-[#0E3F3A]/45 via-transparent to-black/15" />
          <div
            className={`absolute top-4 inset-e-4 inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold shadow-md backdrop-blur-md ${meta.chipClassName}`}
          >
            <BundleChipIcon productType={bundle.productType} />
            {meta.chip}
          </div>
        </div>

        <div className="relative flex flex-1 flex-col p-5.5 text-right sm:p-6">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {hasAgeGroup ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-xs ${meta.ageClassName}`}
              >
                <UsersRound className="size-3.5" strokeWidth={1.8} />
                {bundle.ageGroup}
              </span>
            ) : null}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold backdrop-blur-xs ${
                hasProducts ? meta.countClassName : "bg-white/14 text-white/78"
              }`}
            >
              <BookOpen className="size-3.5" strokeWidth={1.8} />
              {meta.countLabel(displayCount)}
            </span>
          </div>

          <h3 className="text-xl font-bold leading-snug tracking-tight">
            {bundle.title}
          </h3>

          <span
            aria-hidden
            className="my-3 block h-0.5 w-8 rounded-full bg-[#8CE9DF]/50 transition-all duration-300 group-hover:w-14 group-hover:bg-[#8CE9DF]"
          />

          <p className="line-clamp-2 text-sm leading-relaxed text-white/80">
            {bundle.subtitle}
          </p>

          <div className="mt-auto pt-5">
            <span
              className={`pointer-events-none relative inline-flex h-11 w-full items-center justify-between overflow-hidden rounded-full border px-4 text-sm font-bold shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition-all duration-300 ${
                hasProducts
                  ? `${meta.actionClassName.replace("bg-white", "")} border-white/85 bg-transparent group-hover:text-white group-hover:shadow-none`
                  : "border-transparent bg-white/45 text-[#454545]"
              }`}
            >
              {hasProducts ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 translate-x-0 bg-white transition-transform duration-400 ease-out group-hover:translate-x-full"
                />
              ) : null}
              <span className="relative z-10 inline-flex items-center gap-2">
                <Sparkles className="size-4" strokeWidth={1.9} />
                <span>{meta.action}</span>
              </span>
              <ArrowLeft
                className="relative z-10 size-4 transition-transform duration-200 group-hover:-translate-x-1"
                strokeWidth={2}
                aria-hidden
              />
            </span>
          </div>
        </div>
      </article>

      <ProductBundleModal
        bundle={bundle}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

function BundleChipIcon({
  productType,
}: {
  productType: ProductBundleDetails["productType"];
}) {
  if (productType === "book") {
    return <BookOpen className="size-3.5" strokeWidth={1.7} />;
  }

  if (productType === "evidence") {
    return <FileText className="size-3.5" strokeWidth={1.7} />;
  }

  return <GraduationCap className="size-3.5" strokeWidth={1.7} />;
}
