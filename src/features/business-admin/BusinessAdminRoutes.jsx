import { lazy } from "react";
import { Route, Navigate } from "react-router-dom";
import { SuspenseRoute } from "@/app/SuspenseRoute";
import { isSharedAdminCustomersModuleEnabled } from "@/shared/config/sharedAdminCustomers";
import { isSharedAdminOrdersModuleEnabled } from "@/shared/config/sharedAdminOrders";
import { isSharedAdminAccountingModuleEnabled } from "@/shared/config/sharedAdminAccounting";
import { isSharedAdminIntegrationsModuleEnabled } from "@/shared/config/sharedAdminIntegrations";
import { BUSINESS_ADMIN_BASE_PATH, getBusinessAdminPlaceholderNavItems } from "./registry";

const BusinessAdminRoute = lazy(() => import("./BusinessAdminRoute"));
const BusinessAdminLayout = lazy(() => import("./BusinessAdminLayout"));
const BusinessAdminOverview = lazy(() => import("./pages/BusinessAdminOverview"));
const BusinessAdminUsersRoles = lazy(() => import("./pages/BusinessAdminUsersRoles"));
const BusinessAdminCustomers = lazy(() => import("./pages/BusinessAdminCustomers"));
const BusinessAdminCustomerForm = lazy(() => import("./pages/BusinessAdminCustomerForm"));
const BusinessAdminOrders = lazy(() => import("./pages/BusinessAdminOrders"));
const BusinessAdminOrderDetail = lazy(() => import("./pages/BusinessAdminOrderDetail"));
const BusinessAdminPlaceholder = lazy(() => import("./pages/BusinessAdminPlaceholder"));
const BusinessAdminAccounting = lazy(() => import("./pages/BusinessAdminAccounting"));
const BusinessAdminIntegrations = lazy(() => import("./pages/BusinessAdminIntegrations"));

function L({ children }) {
  return <SuspenseRoute>{children}</SuspenseRoute>;
}

export function BusinessAdminAppRoutes() {
  const placeholders = getBusinessAdminPlaceholderNavItems();

  return (
    <Route
      path={BUSINESS_ADMIN_BASE_PATH}
      element={
        <L>
          <BusinessAdminRoute>
            <BusinessAdminLayout />
          </BusinessAdminRoute>
        </L>
      }
    >
      <Route
        index
        element={
          <L>
            <BusinessAdminOverview />
          </L>
        }
      />
      <Route
        path="users"
        element={
          <L>
            <BusinessAdminUsersRoles />
          </L>
        }
      />
      {isSharedAdminCustomersModuleEnabled() && (
        <>
          <Route
            path="customers"
            element={
              <L>
                <BusinessAdminCustomers />
              </L>
            }
          />
          <Route
            path="customers/new"
            element={
              <L>
                <BusinessAdminCustomerForm mode="create" />
              </L>
            }
          />
          <Route
            path="customers/:customerId"
            element={
              <L>
                <BusinessAdminCustomerForm />
              </L>
            }
          />
        </>
      )}
      {isSharedAdminOrdersModuleEnabled() && (
        <>
          <Route
            path="orders"
            element={
              <L>
                <BusinessAdminOrders />
              </L>
            }
          />
          <Route
            path="orders/:orderId"
            element={
              <L>
                <BusinessAdminOrderDetail />
              </L>
            }
          />
        </>
      )}
      {isSharedAdminAccountingModuleEnabled() && (
        <Route
          path="accounting"
          element={
            <L>
              <BusinessAdminAccounting />
            </L>
          }
        />
      )}
      {isSharedAdminIntegrationsModuleEnabled() && (
        <Route
          path="connected-apps"
          element={
            <L>
              <BusinessAdminIntegrations />
            </L>
          }
        />
      )}
      {placeholders.map((item) => (
        <Route
          key={item.id}
          path={item.segment}
          element={
            <L>
              <BusinessAdminPlaceholder title={item.label} />
            </L>
          }
        />
      ))}
      <Route path="*" element={<Navigate to={BUSINESS_ADMIN_BASE_PATH} replace />} />
    </Route>
  );
}