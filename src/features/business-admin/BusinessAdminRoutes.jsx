import { Route, Navigate } from "react-router-dom";
import BusinessAdminRoute from "./BusinessAdminRoute";
import BusinessAdminLayout from "./BusinessAdminLayout";
import BusinessAdminOverview from "./pages/BusinessAdminOverview";
import BusinessAdminUsersRoles from "./pages/BusinessAdminUsersRoles";
import BusinessAdminCustomers from "./pages/BusinessAdminCustomers";
import BusinessAdminCustomerForm from "./pages/BusinessAdminCustomerForm";
import BusinessAdminOrders from "./pages/BusinessAdminOrders";
import BusinessAdminOrderDetail from "./pages/BusinessAdminOrderDetail";
import BusinessAdminPlaceholder from "./pages/BusinessAdminPlaceholder";
import { isSharedAdminCustomersModuleEnabled } from "@/shared/config/sharedAdminCustomers";
import { isSharedAdminOrdersModuleEnabled } from "@/shared/config/sharedAdminOrders";
import { isSharedAdminAccountingModuleEnabled } from "@/shared/config/sharedAdminAccounting";
import { isSharedAdminIntegrationsModuleEnabled } from "@/shared/config/sharedAdminIntegrations";
import BusinessAdminAccounting from "./pages/BusinessAdminAccounting";
import BusinessAdminIntegrations from "./pages/BusinessAdminIntegrations";
import { BUSINESS_ADMIN_BASE_PATH, getBusinessAdminPlaceholderNavItems } from "./registry";

export function BusinessAdminAppRoutes() {
  const placeholders = getBusinessAdminPlaceholderNavItems();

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
      {isSharedAdminOrdersModuleEnabled() && (
        <>
          <Route path="orders" element={<BusinessAdminOrders />} />
          <Route path="orders/:orderId" element={<BusinessAdminOrderDetail />} />
        </>
      )}
      {isSharedAdminAccountingModuleEnabled() && (
        <Route path="accounting" element={<BusinessAdminAccounting />} />
      )}
      {isSharedAdminIntegrationsModuleEnabled() && (
        <Route path="connected-apps" element={<BusinessAdminIntegrations />} />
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