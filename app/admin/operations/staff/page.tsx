/**
 * /admin/operations/staff — restricted staff home (Edition 1)
 */

import { StaffTodayProductScreen } from "@/components/admin/product/staff/StaffTodayProductScreen";
import { StaffHomeScreen } from "@/components/admin/operations/staff";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { loadStaffToday, requireStaffAwarePage } from "@/lib/staff";

export const dynamic = "force-dynamic";

export default async function StaffHomePage() {
  const user = await requireStaffAwarePage("/admin/operations/staff");
  const data = await loadStaffToday(user);

  if (await isProductExperienceActive()) {
    return <StaffTodayProductScreen data={data} />;
  }

  return <StaffHomeScreen data={data} />;
}
