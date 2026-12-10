"use client";

import type { ReactNode } from "react";
import { useProductShellActive } from "@/components/os/product/ProductShellContext";

/**
 * Canonical page frame for operations workspaces inside the product shell.
 */
export function ProductWorkspacePage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const product = useProductShellActive();
  if (!product) {
    return <div className={className}>{children}</div>;
  }
  return (
    <div className={className ? `kxd-product-page ${className}` : "kxd-product-page"}>
      {children}
    </div>
  );
}

export function ProductPageHeader({
  eyebrow,
  title,
  lede,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="kxd-product-page__header">
      {eyebrow ? <p className="kxd-product-page__summary">{eyebrow}</p> : null}
      <h1 className="kxd-product-page__title">{title}</h1>
      {lede ? <p className="kxd-product-page__lede">{lede}</p> : null}
    </header>
  );
}

export function ProductSection({
  title,
  children,
  id,
}: {
  title: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section className="kxd-product-section-block" aria-labelledby={id}>
      <h2 className="kxd-product-section-title" id={id}>
        {title}
      </h2>
      {children}
    </section>
  );
}