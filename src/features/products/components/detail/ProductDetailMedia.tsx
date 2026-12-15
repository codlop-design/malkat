"use client";

import Image from "next/image";

import BookLoader from "@/src/components/BookLoader";
import ShareButton from "@/src/components/ShareButton";
import AddToCartButton from "@/src/features/cart/components/AddToCartButton";
import type { AddToCartPayload } from "@/src/features/cart/types/cart-types";
import FavouriteButton from "@/src/features/products/components/FavouriteButton";
import ContinueLearningButton from "@/src/features/products/components/detail/ContinueLearningButton";
import ProductInterestButton from "@/src/features/products/components/detail/ProductInterestButton";
import TeacherCourseActions, {
  type TeacherCourseActionMode,
} from "@/src/features/products/components/detail/TeacherCourseActions";
import {
  productDetailHref,
  type CatalogSectionKey,
} from "@/src/features/products/types";

type ProductDetailMediaProps = {
  imageSrc: string;
  title: string;
  cartLabel?: string;
  category: CatalogSectionKey;
  slug: string;
  cartPayload: AddToCartPayload;
  showAddToCart?: boolean;
  continueLearningHref?: string;
  teacherCourseMode?: TeacherCourseActionMode;
  isResolvingCourseActions?: boolean;
};

export default function ProductDetailMedia({
  imageSrc,
  title,
  cartLabel = "طلب المنتج",
  category,
  slug,
  cartPayload,
  showAddToCart = true,
  continueLearningHref,
  teacherCourseMode = null,
  isResolvingCourseActions = false,
}: ProductDetailMediaProps) {
  const shareUrl = productDetailHref(category, slug);

  return (
    <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl lg:aspect-square lg:max-h-[420px]">
      <Image
        src={imageSrc}
        alt=""
        fill
        className="object-cover"
        sizes="(max-width: 1024px) 100vw, 45vw"
        priority
      />
      <div className="absolute top-4 inset-s-4 flex gap-2">
        <FavouriteButton
          category={category}
          slug={slug}
          className="size-10"
        />
        <ShareButton
          url={shareUrl}
          title={title}
          className="size-10 rounded-full bg-white/90 text-[#454545] shadow-sm hover:bg-white"
        />
      </div>
      {category === "courses" && isResolvingCourseActions ? (
        <div className="absolute inset-x-4 bottom-4 z-10 flex h-11 items-center justify-center rounded-xl border border-[#E8E8E8] bg-white/95 shadow-sm lg:hidden">
          <BookLoader size="sm" showLabel={false} label="جارٍ التحقق من الصلاحيات" />
        </div>
      ) : teacherCourseMode ? (
        <div className="absolute inset-x-4 bottom-4 z-10 lg:hidden">
          <TeacherCourseActions continueLearningHref={continueLearningHref} mode={teacherCourseMode} compact />
        </div>
      ) : (
        <div
          className={`absolute inset-x-4 bottom-4 z-10 grid gap-2 lg:hidden ${
            continueLearningHref || showAddToCart ? "grid-cols-2" : "grid-cols-1"
          }`}
        >
          {continueLearningHref ? (
            <ContinueLearningButton
              href={continueLearningHref}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90"
            />
          ) : (
            <ProductInterestButton
              className="h-11 rounded-xl bg-white/95 px-3 text-sm shadow-sm"
            />
          )}
          {continueLearningHref ? (
            <ProductInterestButton className="h-11 rounded-xl bg-white/95 px-3 text-sm shadow-sm" />
          ) : showAddToCart ? (
            <AddToCartButton
              payload={cartPayload}
              label={cartLabel}
              iconSize={18}
              variant="button"
              reloadPageOnSuccess
              className="h-11 rounded-xl px-3 text-sm shadow-sm"
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
