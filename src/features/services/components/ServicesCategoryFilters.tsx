import ServicesCategoryFiltersClient from "@/src/features/services/components/ServicesCategoryFiltersClient";
import { mapServiceTypesToFilterCategories } from "@/src/features/services/lib/mapServiceTypeCategories";
import {
  parseServiceCategory,
  ServiceTypeApiItem,
} from "@/src/features/services/types";

type ServicesCategoryFiltersProps = {
  category?: string | null;
  types: ServiceTypeApiItem[];
  allTotalCount: number;
};

export default function ServicesCategoryFilters({
  category,
  types,
  allTotalCount,
}: ServicesCategoryFiltersProps) {
  const categories = mapServiceTypesToFilterCategories(types, allTotalCount);
  const active = parseServiceCategory(category);

  return (
    <section className="bg-[#FAFAFA] pt-6 pb-2 md:pt-8">
      <div className="container">
        <div className="overflow-hidden rounded-[24px] border border-[#E5ECEA] bg-white p-3.5 shadow-[0_10px_32px_rgba(14,63,58,0.06)] sm:p-4 md:p-5">
          <ServicesCategoryFiltersClient
            active={active}
            categories={categories}
          />
        </div>
      </div>
    </section>
  );
}
