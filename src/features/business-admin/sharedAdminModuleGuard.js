export function isSharedAdminModuleDisabledError(error) {
  return (
    error?.response?.status === 503 && error?.response?.data?.code === "module_disabled"
  );
}