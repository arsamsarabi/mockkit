import { useStore as useNanostoresStore } from "@nanostores/react";
import { computed } from "nanostores";
import { useMemo } from "react";
import type { MockConfigState } from "@arsams/mockkit";
import { $mockConfigState } from "@arsams/mockkit";

/**
 * React hook for consuming the mock config store.
 * Uses @nanostores/react for efficient subscriptions.
 * Supports selector pattern for efficient re-renders.
 *
 * @param selector - Function that selects a portion of the store state
 * @returns The selected portion of the store state
 *
 * @example
 * ```typescript
 * const enabled = useStore((state) => state.enabled);
 * const routes = useStore((state) => state.routes);
 * ```
 */
export const useStore = <T>(selector: (state: MockConfigState) => T): T => {
  const $selected = useMemo(
    () => computed($mockConfigState, selector),
    [selector],
  );

  return useNanostoresStore($selected);
};
