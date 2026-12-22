/**
 * Nav and route registry for the business admin shell.
 * Future shared-admin (Refine) modules can register additional segments here.
 */
import { isSharedAdminCustomersModuleEnabled } from "@/shared/config/sharedAdminCustomers";
import { isSharedAdminOrdersModuleEnabled } from "@/shared/config/sharedAdminOrders";
import { isSharedAdminAccountingModuleEnabled } from "@/shared/config/sharedAdminAccounting";
import { isSharedAdminIntegrationsModuleEnabled } from "@/shared/config/sharedAdminIntegrations";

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
  {
    id: "connected-apps",
    label: "Connected apps",
    segment: "connected-apps",
    module: "integrations",
    placeholderWhenModuleOff: true,
  },
  {
    id: "accounting",
    label: "Accounting",
    segment: "accounting",
    module: "accounting",
  },
];

const extraModules = [];

export function registerBusinessAdminNavItems(items) {
  if (!Array.isArray(items)) return;
  extraModules.push(...items);
}

function isModuleNavVisible(item, env) {
  if (item.module === "customers") return isSharedAdminCustomersModuleEnabled(env);
  if (item.module === "orders") return isSharedAdminOrdersModuleEnabled(env);
  if (item.module === "accounting") return isSharedAdminAccountingModuleEnabled(env);
  if (item.module === "integrations") return isSharedAdminIntegrationsModuleEnabled(env);
  return true;
}

function isSuperAdminViewer(user) {
  return user?.role === "super_admin";
}

export function isBusinessAdminNavItemLive(item, env) {
  if (item.placeholder) return false;
  if (!item.module) return true;
  return isModuleNavVisible(item, env);
}

export function getVisibleBusinessAdminNavItems(env = import.meta.env, { user } = {}) {
  const superAdmin = isSuperAdminViewer(user);
  return getBusinessAdminNavItems(env)
    .filter((item) => {
      if (isBusinessAdminNavItemLive(item, env)) return true;
      return superAdmin;
    })
    .map((item) => {
      if (isBusinessAdminNavItemLive(item, env)) return item;
      return {
        ...item,
        label: `${item.label} (off)`,
        navDisabled: true,
      };
    });
}

/** Overview shortcuts for shared-admin modules (no Coming soon placeholders). */
export function getBusinessAdminModuleTiles(env = import.meta.env, { user } = {}) {
  const superAdmin = isSuperAdminViewer(user);
  return getBusinessAdminNavItems(env)
    .filter((item) => item.module)
    .map((item) => {
      const enabled = isModuleNavVisible(item, env);
      return {
        id: item.id,
        label: enabled ? item.label : `${item.label} (off)`,
        segment: item.segment,
        enabled,
      };
    })
    .filter((tile) => tile.enabled || superAdmin);
}

export function getBusinessAdminPlaceholderNavItems(env = import.meta.env) {
  return getVisibleBusinessAdminNavItems(env).filter((item) => item.placeholder);
}

function resolveBusinessAdminNavItem(item, env) {
  if (item.placeholderWhenModuleOff && item.module === "integrations") {
    if (isSharedAdminIntegrationsModuleEnabled(env)) {
      const { placeholderWhenModuleOff: _omit, ...live } = item;
      return live;
    }
    return {
      id: item.id,
      label: item.label,
      segment: item.segment,
      placeholder: true,
    };
  }
  return item;
}

export function getBusinessAdminNavItems(env = import.meta.env) {
  const resolved = businessAdminNavItems.map((item) => resolveBusinessAdminNavItem(item, env));
  return [...resolved, ...extraModules];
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