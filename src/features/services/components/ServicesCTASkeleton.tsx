import BookLoader from "@/src/components/BookLoader";

export default function ServicesCTASkeleton() {
  return (
    <section className="flex min-h-[280px] items-center justify-center bg-[#f0f5f2] py-14 md:min-h-[340px] md:py-16 lg:py-20" aria-busy="true">
      <BookLoader label="جارٍ تحميل قسم التواصل" />
    </section>
  );
}
