"use client";

import { createContext, useContext, type ReactNode } from "react";

const ProductShellContext = createContext(false);

export function ProductShellProvider({
  children,
  active = true,
}: {
  children: ReactNode;
  active?: boolean;
}) {
  return (
    <ProductShellContext.Provider value={active}>{children}</ProductShellContext.Provider>
  );
}

export function useProductShellActive(): boolean {
  return useContext(ProductShellContext);
}