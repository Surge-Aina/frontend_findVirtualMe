import { isSharedAdminUsersRolesModuleEnabled } from "@/shared/config/sharedAdminUsersRoles";
import BusinessAdminUsersRolesLegacy from "./BusinessAdminUsersRolesLegacy";
import BusinessAdminUsersRolesShared from "./BusinessAdminUsersRolesShared";

export default function BusinessAdminUsersRoles() {
  if (isSharedAdminUsersRolesModuleEnabled()) {
    return <BusinessAdminUsersRolesShared />;
  }
  return <BusinessAdminUsersRolesLegacy />;
}