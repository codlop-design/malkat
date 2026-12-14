import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type ContinueLearningButtonProps = {
  href: string;
  className: string;
};

export default function ContinueLearningButton({
  href,
  className,
}: ContinueLearningButtonProps) {
  return (
    <Link href={href} className={className}>
      <span>كمل التعلم</span>
      <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
    </Link>
  );
}
