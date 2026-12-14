export type ProductCategoryId =
  | "all"
  | "books"
  | "activities"
  | "courses"
  | "services"
  | "guides";

export type CatalogSectionKey = Exclude<ProductCategoryId, "all">;

export const VISIBLE_BY_CATEGORY: Record<
  ProductCategoryId,
  CatalogSectionKey[]
> = {
  all: ["books", "courses", "services", "guides"],
  books: ["books"],
  activities: ["activities"],
  courses: ["courses"],
  services: ["services"],
  guides: ["guides"],
};

export function isProductCategoryId(value: string): value is ProductCategoryId {
  return value in VISIBLE_BY_CATEGORY;
}

export function parseProductCategory(
  param: string | null | undefined,
): ProductCategoryId {
  if (param && isProductCategoryId(param)) return param;
  return "all";
}

export function categoryFilterHref(category: ProductCategoryId): string {
  if (category === "all") return "/products";
  return `/products?category=${category}`;
}

export function categoryListingHref(category: CatalogSectionKey): string {
  return `/products/${category}`;
}

export function productDetailHref(
  category: CatalogSectionKey,
  slug: string,
): string {
  return `/products/${category}/${slug}`;
}

export function courseLessonQuizHref(slug: string, lessonId: number): string {
  return `/products/courses/${slug}/lessons/${lessonId}/quiz`;
}

export function courseLessonPerformanceTaskHref(
  slug: string,
  lessonId: number,
): string {
  return `/products/courses/${slug}/lessons/${lessonId}/performance-task`;
}

export function courseLessonDescriptionHref(
  slug: string,
  lessonId: number,
): string {
  return `/products/courses/${slug}/lessons/${lessonId}/description`;
}

export function resolveProductHref(
  category: CatalogSectionKey,
  slug: string,
  href?: string,
): string {
  return href ?? productDetailHref(category, slug);
}
