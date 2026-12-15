import BookLoader from "@/src/components/BookLoader";

export default function HowItWorksSkeleton() {
  return (
    <section className="flex min-h-[320px] items-center justify-center bg-[#F5F0E8] py-14 md:min-h-[380px] md:py-20" aria-busy="true">
      <BookLoader label="جارٍ تحميل خطوات العمل" />
    </section>
  );
}
