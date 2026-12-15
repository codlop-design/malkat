import BookLoader from "@/src/components/BookLoader";

export default function SideCartSkeleton() {
  return (
    <div className="flex min-h-[300px] items-center justify-center" aria-busy="true">
      <BookLoader label="جارٍ تحميل السلة" />
    </div>
  );
}
