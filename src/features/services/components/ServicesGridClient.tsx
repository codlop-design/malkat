"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Layers } from "lucide-react";
import { useEffect } from "react";

import Pagination from "@/src/components/Pagination";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import type { ServiceCardProps } from "@/src/features/products/components/cards/ServiceCard";
import { useFavourites } from "@/src/features/products/context/FavouritesProvider";
import type { CatalogPagination } from "@/src/features/products/types/catalogApi";
import ServiceListingCard from "@/src/features/services/components/ServiceListingCard";
import {
  servicesPaginationSearchParams,
  type ServiceCategoryId,
} from "@/src/features/services/types";
import { fadeUp, motionViewport, staggerContainer } from "@/src/lib/motion";

type ServicesGridClientProps = {
  items: ServiceCardProps[];
  pagination: CatalogPagination;
  category: ServiceCategoryId;
};

export default function ServicesGridClient({
  items,
  pagination,
  category,
}: ServicesGridClientProps) {
  const shouldReduceMotion = useReducedMotion();
  const { isAuthenticated, isAuthReady } = useAuth();
  const { syncCatalogList } = useFavourites();
  const currentPage = pagination.current_page;
  const totalPages = Math.max(1, pagination.last_page);

  useEffect(() => {
    if (!isAuthReady) return;

    void syncCatalogList("services", currentPage);
  }, [currentPage, isAuthReady, isAuthenticated, syncCatalogList]);

  return (
    <section className="bg-linear-to-b from-[#FAFAFA] to-white pt-4 pb-16 md:pb-22">
      <div className="container">
        {items.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-[24px] border border-dashed border-primary/25 bg-white px-6 py-14 text-center shadow-[0_8px_28px_rgba(14,63,58,0.04)]">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-[#E8F6F4] text-primary ring-1 ring-primary/15">
              <Layers className="size-6" strokeWidth={1.8} aria-hidden />
            </span>
            <p className="text-base font-bold text-[#171717]">
              لا توجد خدمات في هذا التصنيف
            </p>
            <p className="text-sm text-[#666666]">
              جرّب اختيار تصنيف آخر لعرض الخدمات المتاحة.
            </p>
          </div>
        ) : (
          <motion.ul
            key={`${category}-${currentPage}`}
            initial={shouldReduceMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={motionViewport}
            variants={staggerContainer(0.06, 0.04)}
            className="mt-8 grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
          >
            {items.map((service) => (
              <motion.li key={service.id} variants={fadeUp} className="h-full">
                <ServiceListingCard service={service} />
              </motion.li>
            ))}
          </motion.ul>
        )}

        <div className="mt-12">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            basePath="/services"
            searchParams={servicesPaginationSearchParams(category)}
          />
        </div>
      </div>
    </section>
  );
}
