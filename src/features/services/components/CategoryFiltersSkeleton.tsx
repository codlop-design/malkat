import BookLoader from "@/src/components/BookLoader";

export default function CategoryFiltersSkeleton() {
  return (
    <section className="bg-[#FAFAFA]" aria-busy="true">
      <div className="container flex min-h-[112px] items-center justify-center py-6">
        <BookLoader size="sm" label="جارٍ تحميل تصنيفات الخدمات" />
      </div>
    </section>
  );
}
