import Link from "next/link";

export function ProductRow({
  title,
  meta,
  href,
}: {
  title: string;
  meta: string;
  href?: string | null;
}) {
  if (href) {
    return (
      <Link href={href} className="kxd-product-row">
        <span className="kxd-product-row__title">{title}</span>
        <span className="kxd-product-row__meta">{meta}</span>
      </Link>
    );
  }
  return (
    <div className="kxd-product-row">
      <span className="kxd-product-row__title">{title}</span>
      <span className="kxd-product-row__meta">{meta}</span>
    </div>
  );
}

export function ProductMetric({
  value,
  label,
  href,
}: {
  value: string;
  label: string;
  href?: string;
}) {
  const body = (
    <>
      <p
        className={
          value === "—"
            ? "kxd-product-stat__value kxd-product-stat__value--empty"
            : "kxd-product-stat__value"
        }
      >
        {value}
      </p>
      <p className="kxd-product-stat__label">{label}</p>
    </>
  );
  if (href) {
    return (
      <Link href={href} className="kxd-product-metric kxd-product-metric--link">
        {body}
      </Link>
    );
  }
  return <div className="kxd-product-metric">{body}</div>;
}