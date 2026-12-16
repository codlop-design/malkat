"use client";

import { Suspense, useEffect, useState } from "react";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getUserRole } from "@/src/features/auth/roles";
import type { TeacherCourseActionMode } from "@/src/features/products/components/detail/TeacherCourseActions";
import type { TeacherDashboardSummary } from "@/src/features/teacher/types";
import { apiClient } from "@/src/lib/apiClient";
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
  courseEnrolled?: boolean;
  courseStages?: CourseStage[] | null;
};

export default function ProductDetailPageContent({
  product,
  detail,
  related,
  courseEnrolled = false,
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
  const isTeacher =
    showCourseStages &&
    isAuthReady &&
    isAuthenticated &&
    getUserRole(user) === "instructor";
  const isOrganization =
    showCourseStages &&
    isAuthReady &&
    isAuthenticated &&
    getUserRole(user) === "organization";
  const [resolvedTeacherResult, setResolvedTeacherResult] = useState<{
    slug: string;
    mode: TeacherCourseActionMode;
  } | null>(null);

  useEffect(() => {
    if (!isTeacher) {
      return;
    }

    let cancelled = false;

    void apiClient
      .get<{ success?: boolean; data?: TeacherDashboardSummary }>(
        TEACHER_API_ENDPOINTS.dashboard,
      )
      .then(({ data: res, status }) => {
        if (cancelled || status >= 400 || !res.success || !res.data) {
          if (!cancelled) {
            setResolvedTeacherResult({ slug: data.slug, mode: null });
          }
          return;
        }
        const ownsCourse = res.data.courses.some((c) => c.slug === data.slug);
        if (!ownsCourse) {
          setResolvedTeacherResult({ slug: data.slug, mode: null });
          return;
        }
        const approved =
          res.data.qualification_status === "accepted" ||
          res.data.qualification_status === "approved";
        setResolvedTeacherResult({
          slug: data.slug,
          mode: approved ? "qualified" : "unqualified",
        });
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedTeacherResult({ slug: data.slug, mode: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isTeacher, data.slug]);

  const isResolvingCourseActions =
    showCourseStages &&
    (!isAuthReady ||
      (isTeacher && resolvedTeacherResult?.slug !== data.slug));
  const resolvedTeacherCourseMode: TeacherCourseActionMode =
    isOrganization && courseEnrolled
      ? "organization"
      : isTeacher && resolvedTeacherResult?.slug === data.slug
        ? resolvedTeacherResult.mode
        : null;

  const isEnrolledStudent =
    showCourseStages &&
    isAuthReady &&
    isAuthenticated &&
    getUserRole(user) === "student" &&
    (courseEnrolled || liveDetail.isBought === true);
  const continueLearningHref = isEnrolledStudent
    ? `/student/courses/${encodeURIComponent(data.slug)}`
    : isOrganization && courseEnrolled
      ? `/organization/courses/${encodeURIComponent(data.slug)}`
      : undefined;
  const hideStages = showCourseStages && (!isAuthReady || isAuthenticated);
  const hideCurriculum = hideStages ||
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
          teacherCourseMode={resolvedTeacherCourseMode}
          isResolvingCourseActions={isResolvingCourseActions}
          rating={rating}
          reviewCount={reviewCount}
        />

        <ProductDetailExtendedSections
          detail={liveDetail}
          hideCurriculum={hideCurriculum}
        />

        {showCourseStages && !hideStages ? (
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
