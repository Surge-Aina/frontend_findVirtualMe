import { Route, Navigate } from "react-router-dom";
import BusinessAdminRoute from "./BusinessAdminRoute";
import BusinessAdminLayout from "./BusinessAdminLayout";
import BusinessAdminOverview from "./pages/BusinessAdminOverview";
import BusinessAdminUsersRoles from "./pages/BusinessAdminUsersRoles";
import BusinessAdminCustomers from "./pages/BusinessAdminCustomers";
import BusinessAdminCustomerForm from "./pages/BusinessAdminCustomerForm";
import BusinessAdminPlaceholder from "./pages/BusinessAdminPlaceholder";
import { isSharedAdminCustomersModuleEnabled } from "@/shared/config/sharedAdminCustomers";
import { BUSINESS_ADMIN_BASE_PATH, getBusinessAdminNavItems } from "./registry";

export function BusinessAdminAppRoutes() {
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
      {isSharedAdminCustomersModuleEnabled() && (
        <>
          <Route path="customers" element={<BusinessAdminCustomers />} />
          <Route path="customers/new" element={<BusinessAdminCustomerForm mode="create" />} />
          <Route path="customers/:customerId" element={<BusinessAdminCustomerForm />} />
        </>
      )}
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