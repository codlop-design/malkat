"use client";

import { Suspense } from "react";

import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getUserRole } from "@/src/features/auth/roles";
import CourseStagesSection from "@/src/features/products/components/detail/CourseStagesSection";
import ProductDetailExtendedSections from "@/src/features/products/components/detail/ProductDetailExtendedSections";
import ProductDetailMainCard from "@/src/features/products/components/detail/ProductDetailMainCard";
import ProductReviewsSection from "@/src/features/products/components/detail/ProductReviewsSection";
import RelatedProductsSection from "@/src/features/products/components/detail/RelatedProductsSection";
import { REVIEWS_TITLE } from "@/src/features/products/data/productDetailLabels";
import type { CatalogProduct } from "@/src/features/products/data/catalogAccess";
import type { CourseStage } from "@/src/features/products/data/courseStages";
import type { ProductDetailMeta } from "@/src/features/products/data/productDetail";
import { useProductDetailLiveState } from "@/src/features/products/hooks/useProductDetailLiveState";

type ProductDetailPageContentProps = {
  product: CatalogProduct;
  detail: ProductDetailMeta;
  related: CatalogProduct[];
  courseStages?: CourseStage[] | null;
};

export default function ProductDetailPageContent({
  product,
  detail,
  related,
  courseStages = null,
}: ProductDetailPageContentProps) {
  const { category, data } = product;
  const { isAuthenticated, isAuthReady, user } = useAuth();
  const {
    liveDetail,
    setLiveDetail,
    cartPayload,
    showAddToCart,
    rating,
    reviewCount,
  } = useProductDetailLiveState(product, detail);

  const hasLoadedCourseStagesWithLessons =
    courseStages?.some((stage) => stage.lessons.length > 0) ?? false;
  const hasFallbackCourseStages =
    liveDetail.curriculum?.some((section) => (section.lessons?.length ?? 0) > 0) ??
    false;
  const showCourseStages = category === "courses";
  const isEnrolledStudent =
    showCourseStages &&
    isAuthReady &&
    isAuthenticated &&
    getUserRole(user) === "student" &&
    liveDetail.isBought === true;
  const continueLearningHref = isEnrolledStudent
    ? `/student/courses/${encodeURIComponent(data.slug)}`
    : undefined;
  const hideCurriculum =
    hasLoadedCourseStagesWithLessons || hasFallbackCourseStages;

  return (
    <div className="bg-[#FAFAFA] pb-16 pt-8 md:pt-10">
      <div className="container" dir="rtl">
        <ProductDetailMainCard
          product={product}
          detail={liveDetail}
          cartPayload={cartPayload}
          showAddToCart={showAddToCart}
          continueLearningHref={continueLearningHref}
          rating={rating}
          reviewCount={reviewCount}
        />

        <ProductDetailExtendedSections
          detail={liveDetail}
          hideCurriculum={hideCurriculum}
        />

        {showCourseStages && !isEnrolledStudent ? (
          <Suspense fallback={null}>
            <CourseStagesSection
              slug={data.slug}
              initialStages={courseStages}
              fallbackCurriculum={liveDetail.curriculum}
              isPurchased={liveDetail.isBought === true}
            />
          </Suspense>
        ) : null}

        <ProductReviewsSection
          detail={liveDetail}
          title={REVIEWS_TITLE[category]}
          category={category}
          slug={data.slug}
          onDetailUpdated={setLiveDetail}
        />
        <RelatedProductsSection products={related} />
      </div>
    </div>
  );
}
