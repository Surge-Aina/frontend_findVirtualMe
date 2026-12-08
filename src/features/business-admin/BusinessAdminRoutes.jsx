import { Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";
import { isBusinessAdminShellVisible } from "@/shared/config/businessAdmin";
import BusinessAdminRoute from "./BusinessAdminRoute";
import BusinessAdminLayout from "./BusinessAdminLayout";
import BusinessAdminOverview from "./pages/BusinessAdminOverview";
import BusinessAdminUsersRoles from "./pages/BusinessAdminUsersRoles";
import BusinessAdminPlaceholder from "./pages/BusinessAdminPlaceholder";
import { BUSINESS_ADMIN_BASE_PATH, getBusinessAdminNavItems } from "./registry";

export function BusinessAdminAppRoutes() {
  const { user } = useContext(AuthContext);
  const { activeAccount } = useContext(AccountContext);

  if (!isBusinessAdminShellVisible({ user, activeAccount })) {
    return null;
  }

  const placeholders = getBusinessAdminNavItems().filter((item) => item.placeholder);

  return (
    <Route
      path={BUSINESS_ADMIN_BASE_PATH}
      element={
        <BusinessAdminRoute>
          <BusinessAdminLayout />
        </BusinessAdminRoute>
      }
    >
      <Route index element={<BusinessAdminOverview />} />
      <Route path="users" element={<BusinessAdminUsersRoles />} />
      {placeholders.map((item) => (
        <Route
          key={item.id}
          path={item.segment}
          element={<BusinessAdminPlaceholder title={item.label} />}
        />
      ))}
      <Route path="*" element={<Navigate to={BUSINESS_ADMIN_BASE_PATH} replace />} />
    </Route>
  );
}