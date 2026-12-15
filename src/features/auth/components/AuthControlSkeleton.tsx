import BookLoader from "@/src/components/BookLoader";
import { cn } from "@/src/lib/utils";

type AuthControlSkeletonProps = {
  className?: string;
};

export default function AuthControlSkeleton({
  className,
}: AuthControlSkeletonProps) {
  return (
    <div
      className={cn(
        "flex size-10 items-center justify-center rounded-full bg-[#E8F6F4] ring-1 ring-primary/15",
        className,
      )}
    >
      <BookLoader size="xs" label="جارٍ تحميل الحساب" showLabel={false} />
    </div>
  );
}
