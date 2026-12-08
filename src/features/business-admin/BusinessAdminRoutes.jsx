import { Route, Navigate } from "react-router-dom";
import { isBusinessAdminEnabled } from "@/shared/config/businessAdmin";
import BusinessAdminRoute from "./BusinessAdminRoute";
import BusinessAdminLayout from "./BusinessAdminLayout";
import BusinessAdminOverview from "./pages/BusinessAdminOverview";
import BusinessAdminUsersRoles from "./pages/BusinessAdminUsersRoles";
import BusinessAdminPlaceholder from "./pages/BusinessAdminPlaceholder";
import { getBusinessAdminNavItems } from "./registry";

export function BusinessAdminAppRoutes() {
  if (!isBusinessAdminEnabled()) {
    return null;
  }

  const placeholders = getBusinessAdminNavItems().filter((item) => item.placeholder);

  return (
    <Route
      path="/admin/business"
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
      <Route path="*" element={<Navigate to="/admin/business" replace />} />
    </Route>
  );
}