"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { KxdBadge, KxdEmptyState, KxdSurface, type KxdBadgeVariant } from "@/components/os";
import { useProductShellActive } from "@/components/os/product/ProductShellContext";
import { productBadgeClass } from "@/components/os/product/compositions/product-badge";

export function OpsSectionHead({
  label,
  count,
  href,
  linkText,
}: {
  label: string;
  count?: number;
  href?: string;
  linkText?: string;
}) {
  const product = useProductShellActive();

  if (product) {
    return (
      <div className="kxd-product-toolbar" style={{ marginBottom: "var(--kxd-product-space-4)" }}>
        <h2 className="kxd-product-section-title kxd-product-section-title--inline">
          {label}
          {count !== undefined && count > 0 ? (
            <span className="kxd-product-badge" style={{ marginLeft: "0.5rem" }}>
              {count}
            </span>
          ) : null}
        </h2>
        {href ? (
          <Link href={href} className="kxd-product-btn kxd-product-btn--text">
            {linkText ?? "View"}
          </Link>
        ) : (
          <span />
        )}
      </div>
    );
  }

  return (
    <div className="kxd-os-ops-section-head">
      <div className="kxd-os-ops-section-head__left">
        <p className="kxd-os-section__label">{label}</p>
        {count !== undefined && count > 0 && (
          <span className="kxd-os-ops-count">{count}</span>
        )}
      </div>
      {href && (
        <Link href={href} className="kxd-os-link-quiet">
          {linkText ?? "View"}
        </Link>
      )}
    </div>
  );
}

export function OpsCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const product = useProductShellActive();
  if (product) {
    return (
      <div className={className ? `kxd-product-card ${className}` : "kxd-product-card"}>
        {children}
      </div>
    );
  }
  return (
    <KxdSurface variant="glass" className={`kxd-os-ops-briefing-surface${className ? ` ${className}` : ""}`}>
      {children}
    </KxdSurface>
  );
}

export function OpsListRow({
  children,
  href,
  className,
}: {
  children: ReactNode;
  href?: string;
  className?: string;
}) {
  const product = useProductShellActive();
  if (product) {
    if (href) {
      return (
        <Link href={href} className={`kxd-product-row ${className ?? ""}`.trim()}>
          {children}
        </Link>
      );
    }
    return <div className={`kxd-product-card ${className ?? ""}`.trim()}>{children}</div>;
  }

  const rowClass = `kxd-os-ops-list-row${className ? ` ${className}` : ""}`;
  if (href) {
    return (
      <Link href={href} className={rowClass}>
        {children}
      </Link>
    );
  }
  return <div className={rowClass}>{children}</div>;
}

export function OpsEmpty({ message }: { message: string }) {
  const product = useProductShellActive();
  if (product) {
    return <p className="kxd-product-empty">{message}</p>;
  }
  return <KxdEmptyState title={message} />;
}

export function OpsStatusBadge({
  label,
  variant = "default",
}: {
  label: string;
  variant?: KxdBadgeVariant;
}) {
  const product = useProductShellActive();
  if (product) {
    return <span className={productBadgeClass(variant)}>{label}</span>;
  }
  return <KxdBadge variant={variant}>{label}</KxdBadge>;
}

export function OpsKpiStrip({
  items,
}: {
  items: Array<{
    label: string;
    value: string;
    sub?: string;
    alert?: boolean;
  }>;
}) {
  const product = useProductShellActive();

  if (product) {
    return (
      <div className="kxd-product-metrics kxd-product-metrics--compact">
        {items.map((kpi) => (
          <div key={kpi.label} className="kxd-product-metric kxd-product-metric--compact">
            <p className="kxd-product-metric__label">{kpi.label}</p>
            <p
              className="kxd-product-metric__value"
              style={kpi.alert ? { color: "#8b2e2e" } : undefined}
            >
              {kpi.value}
            </p>
            {kpi.sub ? <p className="kxd-product-card__meta">{kpi.sub}</p> : null}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="kxd-os-ops-kpi-strip">
      {items.map((kpi) => (
        <div key={kpi.label} className="kxd-os-ops-kpi-cell">
          <p className="kxd-os-metric__label">{kpi.label}</p>
          <p
            className={`kxd-os-ops-kpi-cell__value${kpi.alert ? " kxd-os-ops-kpi-cell__value--alert" : ""}`}
          >
            {kpi.value}
          </p>
          {kpi.sub && <p className="kxd-os-metric__sub">{kpi.sub}</p>}
        </div>
      ))}
    </div>
  );
}

export function OpsFocusPill({
  label,
  description,
  tone = "default",
}: {
  label: string;
  description: string;
  tone?: "default" | "warning" | "critical" | "clear";
}) {
  const product = useProductShellActive();
  if (product) {
    const badge =
      tone === "critical"
        ? "kxd-product-badge kxd-product-badge--critical"
        : tone === "warning"
          ? "kxd-product-badge kxd-product-badge--warning"
          : "kxd-product-badge";
    return (
      <div className="kxd-product-card" style={{ marginBottom: "0.75rem" }}>
        <span className={badge}>{label}</span>
        <p className="kxd-product-card__meta" style={{ marginTop: "0.35rem" }}>
          {description}
        </p>
      </div>
    );
  }

  return (
    <div className={`kxd-os-ops-focus kxd-os-ops-focus--${tone}`}>
      <span className="kxd-os-ops-focus__dot" aria-hidden="true" />
      <div>
        <p className="kxd-os-ops-focus__label">{label}</p>
        <p className="kxd-os-ops-focus__desc">{description}</p>
      </div>
    </div>
  );
}

export function OpsQuickGrid({
  items,
}: {
  items: Array<{ label: string; sub: string; href: string }>;
}) {
  const product = useProductShellActive();

  if (product) {
    return (
      <div
        className="kxd-product-card-list"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(11rem, 1fr))",
          gap: "var(--kxd-product-space-3)",
        }}
      >
        {items.map((action) => (
          <Link key={action.href} href={action.href} className="kxd-product-card">
            <p className="kxd-product-card__title">{action.label}</p>
            <p className="kxd-product-card__meta">{action.sub}</p>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="kxd-os-ops-quick-grid">
      {items.map((action) => (
        <Link key={action.href} href={action.href} className="kxd-os-ops-quick-cell">
          <p className="kxd-os-ops-quick-cell__label">{action.label}</p>
          <p className="kxd-os-ops-quick-cell__sub">{action.sub}</p>
        </Link>
      ))}
    </div>
  );
}