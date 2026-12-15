type LoadingDotsProps = {
  label?: string;
  className?: string;
};

export default function LoadingDots({
  label = "جارٍ التحميل",
  className = "",
}: LoadingDotsProps) {
  return (
    <span role="status" aria-label={label} className={`loading-dots ${className}`}>
      <span aria-hidden="true" />
      <span aria-hidden="true" />
      <span aria-hidden="true" />
    </span>
  );
}
