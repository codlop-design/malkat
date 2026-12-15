import BookLoader from "@/src/components/BookLoader";

export default function ServicesIntroSkeleton() {
  return (
    <section className="flex min-h-[240px] items-center justify-center py-10 md:min-h-[280px] md:py-14" aria-busy="true">
      <BookLoader label="جارٍ تحميل مقدمة الخدمات" />
    </section>
  );
}
