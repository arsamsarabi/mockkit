/* -----------------------------------------------------------------------
  Main package exports for @arsams/mockkit

  This file exports all public APIs for the MSW mocking package:
  - Store utilities and actions
  - Builder utilities
  - Type definitions
  - Scenario management functions
----------------------------------------------------------------------- */

/* -----------------------------------------------------------------------
  Store utilities and actions (framework-agnostic)
----------------------------------------------------------------------- */
export {
	$mockConfigState,
	$scenarios,
	$currentScenario,
	$streamEventSequences,
	$activeStream,
	setGlobalEnabled,
	setLogRequests,
	setScenario,
	clearScenario,
	setRouteMode,
	enableRoute,
	disableRoute,
	setRouteConfig,
	getRouteMode,
	isRouteEnabled,
	getRouteConfig,
	setActiveStreamSequence,
	clearActiveStreamSequence,
	setIsOpen,
	toggleIsOpen,
} from './stores'

/* -----------------------------------------------------------------------
  Builder utilities
----------------------------------------------------------------------- */
export { buildRestHandler, type RestHandlerConfig } from './builders'

/* -----------------------------------------------------------------------
  Type definitions
----------------------------------------------------------------------- */
export type {
	ResponseMode,
	RouteConfig,
	ScenarioConfig,
	StreamEventSequence,
	MockConfigState,
} from './types'

/* -----------------------------------------------------------------------
  Scenario management
----------------------------------------------------------------------- */
export { addScenario, getScenario, getAllScenarios } from './stores/scenarios.store'

/* -----------------------------------------------------------------------
  Stream event sequence management
----------------------------------------------------------------------- */
export { addStreamSequence, getStreamSequence, getAllStreamSequences } from './stores/streams.store'

/* -----------------------------------------------------------------------
  Node/Test server setup
----------------------------------------------------------------------- */
export { setupMockServer, type SetupMockServerOptions } from './node'

/* -----------------------------------------------------------------------
  Utility functions
----------------------------------------------------------------------- */
export { createUnhandledRequestWarning } from './utils'
export { logger } from './utils/logger'
export {
	createMockEvent,
	createStreamEvent,
	createWeatherCurrentConditionsEvent,
	createWeatherForecastUpdateEvent,
	createWeatherAlertEvent,
	createWeatherDataUpdateEvent,
	createErrorEvent,
	RunStatus,
	type RunStatusValue,
	type CreateMockEventOptions,
	type StreamEvent,
	type StreamEventMap,
} from './utils/streamEvents'
