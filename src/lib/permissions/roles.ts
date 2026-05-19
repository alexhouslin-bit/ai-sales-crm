import type { AppRole } from "@/types/crm";

const roleRank: Record<AppRole, number> = {
  sales_agent: 1,
  sales_manager: 2,
  super_admin: 3
};

export function canAccessRole(userRole: AppRole, requiredRole: AppRole) {
  return roleRank[userRole] >= roleRank[requiredRole];
}

export function canManageTeam(userRole: AppRole) {
  return canAccessRole(userRole, "sales_manager");
}

export function canManageOrganization(userRole: AppRole) {
  return userRole === "super_admin";
}
