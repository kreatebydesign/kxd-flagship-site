import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import type { CSSProperties } from "react";
import { resolveStudioExperienceHtmlClass } from "@/lib/studio/experience";
import { FlagshipPreviewBootScript } from "@/components/admin/shared/FlagshipPreviewBootScript";
import { ThemeBootScript } from "@/components/admin/shared/ThemeBootScript";
import { resolveOperationsAdminPageContext } from "@/lib/admin/operations-page-context";
import "../../admin/flagship-v4/flagship-v4-layout.css";
import "../../admin/product/sales/kxd-sales-shell.css";
import "../../admin/product/kxd-experience-composition.css";

const BODY_STYLE = {
  ["--kxd-admin-surface" as string]: "transparent",
} as CSSProperties;

export const metadata: Metadata = {
  title: {
    default: "Operations | KXD OS",
    template: "%s | Operations | KXD OS",
  },
  description:
    "KXD OS operations: founder business lens, finances, clients, work, revenue, and workflow surfaces.",
};

export default async function OperationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { experienceClass } = resolveStudioExperienceHtmlClass();
  const pageContext = await resolveOperationsAdminPageContext();
  if (pageContext.destination !== "operations") {
    redirect(`/${pageContext.destination}`);
  }

  return (
    <html lang="en" className={experienceClass} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <ThemeBootScript />
        <FlagshipPreviewBootScript />
      </head>
      <body className="kxd-admin kxd-admin--operations" style={BODY_STYLE}>
        <Suspense fallback={children}>{children}</Suspense>
      </body>
    </html>
  );
}