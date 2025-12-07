import { atom } from "nanostores";
import { persistentAtom } from "@nanostores/persistent";
import {
  applyScenarioToState,
  setCurrentScenario,
  clearCurrentScenario,
} from "./scenarios.store";
import type { MockConfigState, ResponseMode, RouteConfig } from "../types";
import { logger } from "../utils";

export type { MockConfigState } from "../types";

/* -----------------------------------------------------------------------
  Storage key for persisting MSW mock configuration.
  This ensures the configuration persists across page refreshes.
----------------------------------------------------------------------- */
const STORAGE_KEY = "mockkit-config";

/* -----------------------------------------------------------------------
  Initial state for the mock configuration store.
  This provides sensible defaults: mocking enabled, no active scenario,
  empty route registry (routes will be added as handlers are registered).
----------------------------------------------------------------------- */
const makeInitialState = (): MockConfigState => ({
  isOpen: false,
  enabled: true,
  logRequests: false,
  routes: {},
});

/* -----------------------------------------------------------------------
  Framework-agnostic mock configuration store using Nanostores.
  
  This uses Nanostores for state management, which is framework-agnostic
  and works in any environment (browser, Node.js, etc.) without framework
  dependencies.
  
  React hooks can subscribe to changes via @nanostores/react, but the
  store itself has zero React dependencies.
----------------------------------------------------------------------- */

const createStateStore = () => {
  const initialState = makeInitialState();
  const persisted = loadPersistedState();

  const mergedState: MockConfigState = {
    ...initialState,
    ...persisted,
  };

  const isBrowser =
    typeof window !== "undefined" && typeof window.localStorage !== "undefined";

  if (isBrowser) {
    return persistentAtom<MockConfigState>(STORAGE_KEY, mergedState, {
      encode: (value: MockConfigState) => {
        const toPersist = {
          enabled: value.enabled,
          logRequests: value.logRequests,
          routes: value.routes,
          isOpen: value.isOpen,
        };
        return JSON.stringify(toPersist);
      },
      decode: (value: string) => {
        try {
          const parsed = JSON.parse(value);
          return {
            ...mergedState,
            ...parsed,
          };
        } catch (error) {
          logger.warn("Failed to decode persisted state:", error);
          return mergedState;
        }
      },
    });
  }

  return atom(mergedState);
};

export const $mockConfigState = createStateStore();

function loadPersistedState(): Partial<MockConfigState> {
  if (
    typeof window === "undefined" ||
    typeof window.localStorage === "undefined"
  ) {
    return {};
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed;
    }
  } catch (error) {
    logger.warn("Failed to load persisted state:", error);
  }

  return {};
}


/* -----------------------------------------------------------------------
  Store Actions
  These functions provide a clean API for updating the store state.
----------------------------------------------------------------------- */

/**
 * Toggle the control panel visibility.
 */
export const toggleIsOpen = (): void => {
  $mockConfigState.set({
    ...$mockConfigState.get(),
    isOpen: !$mockConfigState.get().isOpen,
  });
};

/**
 * Set the control panel visibility.
 */
export const setIsOpen = (isOpen: boolean): void => {
  $mockConfigState.set({ ...$mockConfigState.get(), isOpen });
};

/**
 * Enable or disable mocking globally for all routes.
 */
export const setGlobalEnabled = (enabled: boolean): void => {
  $mockConfigState.set({ ...$mockConfigState.get(), enabled });
};

/**
 * Toggle request logging for debugging intercepted requests.
 */
export const setLogRequests = (enabled: boolean): void => {
  $mockConfigState.set({ ...$mockConfigState.get(), logRequests: enabled });
};

/**
 * Apply a scenario configuration to set multiple routes' modes at once.
 */
export const setScenario = (name: string): void => {
  const currentState = $mockConfigState.get();
  const updatedState = applyScenarioToState(currentState, name);
  $mockConfigState.set(updatedState);
  setCurrentScenario(name);
};

/**
 * Clear the currently active scenario, reverting to custom route configurations.
 */
export const clearScenario = (): void => {
  clearCurrentScenario();
};

/**
 * Set the response mode for a specific route.
 */
export const setRouteMode = (routeId: string, mode: ResponseMode): void => {
  const currentState = $mockConfigState.get();
  const existing = currentState.routes[routeId];
  const updatedRoute: RouteConfig = {
    enabled: existing?.enabled ?? true,
    mode,
    label: existing?.label,
    title: existing?.title ?? routeId,
  };

  $mockConfigState.set({
    ...currentState,
    routes: {
      ...currentState.routes,
      [routeId]: updatedRoute,
    },
  });
};

/**
 * Enable mocking for a specific route.
 */
export const enableRoute = (routeId: string): void => {
  const currentState = $mockConfigState.get();
  const existing = currentState.routes[routeId];
  const updatedRoute: RouteConfig = {
    title: existing?.title ?? routeId,
    enabled: true,
    mode: existing?.mode ?? "success",
    label: existing?.label,
  };

  $mockConfigState.set({
    ...currentState,
    routes: {
      ...currentState.routes,
      [routeId]: updatedRoute,
    },
  });
};

/**
 * Disable mocking for a specific route (will passthrough to real backend).
 */
export const disableRoute = (routeId: string): void => {
  const currentState = $mockConfigState.get();
  const existing = currentState.routes[routeId];
  if (!existing) {
    return;
  }

  $mockConfigState.set({
    ...currentState,
    routes: {
      ...currentState.routes,
      [routeId]: {
        ...existing,
        enabled: false,
      },
    },
  });
};

/**
 * Set multiple route configuration properties at once.
 */
export const setRouteConfig = (
  routeId: string,
  config: Partial<RouteConfig>,
): void => {
  const currentState = $mockConfigState.get();
  const existing = currentState.routes[routeId];
  const updatedRoute: RouteConfig = {
    enabled: existing?.enabled ?? true,
    mode: existing?.mode ?? "success",
    label: existing?.label,
    title: existing?.title ?? routeId,
    ...config,
  };

  $mockConfigState.set({
    ...currentState,
    routes: {
      ...currentState.routes,
      [routeId]: updatedRoute,
    },
  });
};

export {
  setActiveStreamSequence,
  clearActiveStreamSequence,
} from "./streams.store";

/* -----------------------------------------------------------------------
  Store Getters (computed from current state)
----------------------------------------------------------------------- */

/**
 * Get the current response mode for a route.
 */
export const getRouteMode = (routeId: string): ResponseMode => {
  return $mockConfigState.get().routes[routeId]?.mode ?? "success";
};

/**
 * Check if a route is enabled for mocking.
 */
export const isRouteEnabled = (routeId: string): boolean => {
  const state = $mockConfigState.get();
  if (!state.enabled) {
    return false;
  }
  const routeConfig = state.routes[routeId];
  return routeConfig?.enabled ?? true;
};

/**
 * Get the full route configuration for a route.
 */
export const getRouteConfig = (routeId: string): RouteConfig | undefined => {
  return $mockConfigState.get().routes[routeId];
};
