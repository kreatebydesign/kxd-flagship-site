"use client";

import type { ReactNode } from "react";
import { useProductShellActive } from "@/components/os/product/ProductShellContext";
import { kxdOsCn } from "./utils";

export function KxdPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const product = useProductShellActive();

  if (product) {
    return (
      <div className={className ? `kxd-product-page ${className}` : "kxd-product-page"}>
        {children}
      </div>
    );
  }

  return <main className={kxdOsCn("kxd-os-page", className)}>{children}</main>;
}