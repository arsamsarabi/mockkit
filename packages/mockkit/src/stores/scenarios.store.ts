import { atom } from 'nanostores'
import { persistentAtom } from '@nanostores/persistent'
import type { MockConfigState, RouteConfig, ScenarioConfig } from '../types'
import { validateScenarioConfig, validateAndLog } from '../utils/validation'
import { logger } from '../utils'

/* -----------------------------------------------------------------------
  Scenario registry store using nanostores.
  This is a reactive store that holds all registered scenarios.
  Scenarios are code-defined and not persisted.
----------------------------------------------------------------------- */
export const $scenarios = atom<Record<string, ScenarioConfig>>({})

/* -----------------------------------------------------------------------
  Currently active scenario store.
  This tracks which scenario is currently active and is persisted.
----------------------------------------------------------------------- */
const SCENARIO_STORAGE_KEY = 'mockkit-current-scenario'

const createCurrentScenarioStore = () => {
	const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

	if (isBrowser) {
		return persistentAtom<string | null>(SCENARIO_STORAGE_KEY, null, {
			encode: (value: string | null) => JSON.stringify(value),
			decode: (value: string) => {
				try {
					return JSON.parse(value)
				} catch (error) {
					logger.warn('Failed to decode persisted current scenario:', error)
					return null
				}
			},
		})
	}

	return atom<string | null>(null)
}

export const $currentScenario = createCurrentScenarioStore()

/**
 * Register a new scenario in the scenario registry.
 *
 * @param name - The scenario name (e.g., "default", "configureRunError")
 * @param config - The scenario configuration
 * @param config.description - Optional human-readable description
 * @param config.routes - Per-route overrides that will be applied when the scenario is set
 *
 * @example
 * ```typescript
 * addScenario("emptyWeather", {
 *   title: "Empty Weather Data",
 *   description: "Weather endpoints return empty responses",
 *   routes: {
 *     "weather.fetch": { mode: "empty" },
 *     "weather.forecast": { mode: "empty" },
 *   },
 * });
 * ```
 */
export const addScenario = (name: string, config: ScenarioConfig): void => {
	const validation = validateScenarioConfig(name, config)
	if (!validateAndLog(validation, 'addScenario')) {
		throw new Error(
			`Invalid scenario configuration${name ? ` for "${name}"` : ''}: ${validation.error || 'Unknown validation error'}`
		)
	}

	$scenarios.set({
		...$scenarios.get(),
		[name]: config,
	})
}

/**
 * Get a scenario configuration by name.
 *
 * @param name - The scenario name
 * @returns The scenario configuration or undefined if not found
 *
 * @example
 * ```typescript
 * const scenario = getScenario("default");
 * ```
 */
export const getScenario = (name: string): ScenarioConfig | undefined => {
	return $scenarios.get()[name]
}

/**
 * Get all registered scenarios.
 *
 * @returns A record of all scenarios keyed by name
 *
 * @example
 * ```typescript
 * const allScenarios = getAllScenarios();
 * // Returns: { default: {...}, configureRunError: {...}, ... }
 * ```
 */
export const getAllScenarios = (): Record<string, ScenarioConfig> => {
	return $scenarios.get()
}

/**
 * Set the currently active scenario.
 */
export const setCurrentScenario = (name: string | null): void => {
	$currentScenario.set(name)
}

/**
 * Clear the currently active scenario.
 */
export const clearCurrentScenario = (): void => {
	$currentScenario.set(null)
}

/**
 * @internal
 * Apply a scenario configuration to an existing mock config state.
 * This is a pure helper that leaves the original state untouched and
 * returns a new object. Store integration can use this to implement
 * actions such as `setScenario(name)`.
 * This is an internal API and should not be used directly.
 */
export const applyScenarioToState = (state: MockConfigState, name: string): MockConfigState => {
	const scenario = $scenarios.get()[name]

	if (!scenario || !scenario.routes) {
		return state
	}

	const updatedRoutes: Record<string, RouteConfig> = { ...state.routes }

	Object.entries(scenario.routes).forEach(([routeId, partialConfig]) => {
		const existing = updatedRoutes[routeId] ?? {
			enabled: true,
			mode: state.routes[routeId]?.mode ?? 'success',
			title: state.routes[routeId]?.title ?? routeId,
		}

		updatedRoutes[routeId] = {
			...existing,
			...partialConfig,
		}
	})

	return {
		...state,
		routes: updatedRoutes,
	}
}
