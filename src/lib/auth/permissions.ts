export function canManageOrganization(role: string) {
  return role === "owner";
}

export function canManagePriceList(role: string) {
  return role === "owner";
}
