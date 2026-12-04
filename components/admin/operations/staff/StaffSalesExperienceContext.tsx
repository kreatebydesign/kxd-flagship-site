"use client";

import { createContext, useContext } from "react";
import type { StaffSalesExperience } from "@/lib/staff/sales/experience";

const StaffSalesExperienceContext = createContext<StaffSalesExperience | null>(null);

export function StaffSalesExperienceProvider({
  experience,
  children,
}: {
  experience: StaffSalesExperience;
  children: React.ReactNode;
}) {
  return (
    <StaffSalesExperienceContext.Provider value={experience}>
      {children}
    </StaffSalesExperienceContext.Provider>
  );
}

export function useStaffSalesExperience(): StaffSalesExperience {
  const ctx = useContext(StaffSalesExperienceContext);
  if (!ctx) {
    throw new Error("StaffSalesExperienceProvider is required.");
  }
  return ctx;
}