import BookLoader from "@/src/components/BookLoader";

export default function ServicesGridSkeleton() {
  return (
    <section className="flex min-h-[320px] items-center justify-center bg-[#FAFAFA] pb-14 md:min-h-[400px] md:pb-20" aria-busy="true">
      <BookLoader label="جارٍ تحميل الخدمات" />
    </section>
  );
}
