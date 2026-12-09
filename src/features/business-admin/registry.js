/**
 * Nav and route registry for the business admin shell.
 * Future shared-admin (Refine) modules can register additional segments here.
 */
import { isSharedAdminCustomersModuleEnabled } from "@/shared/config/sharedAdminCustomers";
import { isSharedAdminOrdersModuleEnabled } from "@/shared/config/sharedAdminOrders";

export const BUSINESS_ADMIN_BASE_PATH = "/admin/business";

export const businessAdminNavItems = [
  { id: "overview", label: "Overview", segment: "", end: true },
  { id: "users", label: "Users & roles", segment: "users" },
  {
    id: "customers",
    label: "Customers",
    segment: "customers",
    module: "customers",
  },
  {
    id: "orders",
    label: "Orders",
    segment: "orders",
    module: "orders",
  },
  { id: "connected-apps", label: "Connected apps", segment: "connected-apps", placeholder: true },
  { id: "accounting", label: "Accounting", segment: "accounting", placeholder: true },
];

const extraModules = [];

export function registerBusinessAdminNavItems(items) {
  if (!Array.isArray(items)) return;
  extraModules.push(...items);
}

function isModuleNavVisible(item, env) {
  if (item.module === "customers") return isSharedAdminCustomersModuleEnabled(env);
  if (item.module === "orders") return isSharedAdminOrdersModuleEnabled(env);
  return true;
}

export function getVisibleBusinessAdminNavItems(env = import.meta.env) {
  return getBusinessAdminNavItems().filter((item) => {
    if (item.module) return isModuleNavVisible(item, env);
    return true;
  });
}

export function getBusinessAdminPlaceholderNavItems(env = import.meta.env) {
  return getVisibleBusinessAdminNavItems(env).filter((item) => item.placeholder);
}

export function getBusinessAdminNavItems() {
  return [...businessAdminNavItems, ...extraModules];
}

export function businessAdminHref(segment) {
  if (!segment) return BUSINESS_ADMIN_BASE_PATH;
  return `${BUSINESS_ADMIN_BASE_PATH}/${segment}`;
}

export function isBusinessAdminPath(pathname) {
  return (
    pathname === BUSINESS_ADMIN_BASE_PATH || pathname.startsWith(`${BUSINESS_ADMIN_BASE_PATH}/`)
  );
}