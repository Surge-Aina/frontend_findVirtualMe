import { Suspense } from "react";
import RouteLoadingFallback from "./RouteLoadingFallback";

/** Wraps lazy route elements in Suspense with the shared accessible fallback. */
export function SuspenseRoute({ children }) {
  return <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>;
}