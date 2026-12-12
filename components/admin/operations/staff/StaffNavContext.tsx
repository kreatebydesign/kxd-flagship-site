"use client";

import { createContext, useContext } from "react";

const StaffNavContext = createContext({
  showSalesDevelopmentNav: false,
  salesNavLabel: "Sales",
});

export function StaffNavProvider({
  showSalesDevelopmentNav,
  salesNavLabel = "Sales",
  children,
}: {
  showSalesDevelopmentNav: boolean;
  salesNavLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <StaffNavContext.Provider value={{ showSalesDevelopmentNav, salesNavLabel }}>
      {children}
    </StaffNavContext.Provider>
  );
}

export function useStaffNavContext(): {
  showSalesDevelopmentNav: boolean;
  salesNavLabel: string;
} {
  return useContext(StaffNavContext);
}
