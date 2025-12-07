/* -----------------------------------------------------------------------
  Stream Event Utilities
  
  These utilities help create mock stream events for testing and
  development. They are generic and can work with any stream event type.
  
  Events are grouped by event name (with underscores removed). Users can
  define their own event types that match their application's stream structure.
----------------------------------------------------------------------- */

/* -----------------------------------------------------------------------
  Generic stream event type.
  Users should extend or replace this with their own event type.
----------------------------------------------------------------------- */
export type StreamEvent = {
  Name?: string;
  RunStatus?: number;
  timestamp?: number;
  message?: string;
  RunId?: string;
  experimentId?: string;
  resultJson?: string;
  notificationLevel?: number;
  clientId?: string;
  category?: string;
  code?: number;
  parameters?: string;
  additionalJson?: string;
  from?: string;
  [key: string]: unknown;
};

/* -----------------------------------------------------------------------
  Stream event map - events grouped by event name.
  This is a map of normalized event names to their corresponding events.
----------------------------------------------------------------------- */
export type StreamEventMap = Record<string, StreamEvent>;

/* -----------------------------------------------------------------------
  Run status values (from experiment_automation_pb Status enum).
  These match the Status enum values used by the actual stream.
----------------------------------------------------------------------- */
export const RunStatus = {
  STATUS_SUCCESS: 0,
  STATUS_ERROR: 1,
  STATUS_RUNNING: 2,
  STATUS_COMPLETED: 3,
  STATUS_STOPPED: 4,
  STATUS_PAUSED: 5,
  STATUS_UNKNOWN: 6,
} as const;

export type RunStatusValue = (typeof RunStatus)[keyof typeof RunStatus];

/* -----------------------------------------------------------------------
  Options for creating a mock stream event.
----------------------------------------------------------------------- */
export type CreateMockEventOptions = {
  /* ---------------------------------------------------------------------
    Run status (defaults to STATUS_SUCCESS).
  --------------------------------------------------------------------- */
  RunStatus?: RunStatusValue;

  /* ---------------------------------------------------------------------
    JSON string containing event-specific result data.
    This is parsed by useInitExperimentAutomationStream to extract state,
    chips, currentStep, etc.
  --------------------------------------------------------------------- */
  resultJson?: string;

  /* ---------------------------------------------------------------------
    Timestamp in milliseconds (defaults to current time).
  --------------------------------------------------------------------- */
  timestamp?: number;

  /* ---------------------------------------------------------------------
    Optional error or status message.
  --------------------------------------------------------------------- */
  message?: string;

  /* ---------------------------------------------------------------------
    Run ID (defaults to generated ID).
  --------------------------------------------------------------------- */
  RunId?: string;

  /* ---------------------------------------------------------------------
    Experiment ID (optional).
  --------------------------------------------------------------------- */
  experimentId?: string;
};

/**
 * Creates a mock stream event.
 *
 * The event name should match the actual event name from the backend
 * (e.g., "weather_CurrentConditions"). The name will be normalized
 * (underscores removed) when creating the StreamEvent.
 *
 * @param Name - The event name from the backend (e.g., "weather_CurrentConditions")
 * @param options - Optional configuration for the event
 * @param options.RunStatus - Event status (defaults to STATUS_SUCCESS)
 * @param options.resultJson - JSON string containing event-specific result data
 * @param options.timestamp - Timestamp in milliseconds (defaults to current time)
 * @param options.message - Optional error or status message
 * @param options.RunId - Event run ID (defaults to generated ID)
 * @param options.experimentId - Experiment ID (optional)
 * @returns A partial StreamEvent object
 *
 * @example
 * ```typescript
 * const event = createMockEvent("weather_CurrentConditions", {
 *   RunStatus: RunStatus.STATUS_SUCCESS,
 *   resultJson: JSON.stringify({
 *     location: "San Francisco, CA",
 *     temperature: 22,
 *     condition: "sunny",
 *   }),
 * });
 * ```
 */
export const createMockEvent = (
  Name: string,
  options: CreateMockEventOptions = {},
): Partial<StreamEvent> => {
  const now = Date.now();

  return {
    Name,
    RunStatus: options.RunStatus ?? RunStatus.STATUS_SUCCESS,
    timestamp: options.timestamp ?? now,
    message: options.message ?? "",
    RunId: options.RunId ?? `mock-run-${now}`,
    resultJson: options.resultJson ?? "{}",
    experimentId: options.experimentId,
    notificationLevel: 0,
    clientId: "mock-client",
    category: "",
    code: 0,
    parameters: "",
    additionalJson: "",
    from: "",
  };
};

/**
 * Creates a StreamEventMap object from an array of events.
 *
 * Events are grouped by event name with underscores removed (matching
 * the actual stream behavior). If multiple events have the same
 * event name, only the latest one (by timestamp) is kept.
 *
 * @param events - Array of stream events to group
 * @returns A StreamEventMap object keyed by event name (underscores removed)
 *
 * @example
 * ```typescript
 * const events = [
 *   createMockEvent("weather_CurrentConditions", { ... }),
 *   createMockEvent("weather_ForecastUpdate", { ... }),
 * ];
 * const streamEvent = createStreamEvent(events);
 * ```
 */
export const createStreamEvent = (
  events: Array<Partial<StreamEvent>>,
): StreamEventMap => {
  const grouped: StreamEventMap = {};

  events.forEach((event) => {
    if (event.Name) {
      const Name = event.Name.replace(/_/g, "");

      // If there's already an event for this name, keep the one with the latest timestamp
      const existing = grouped[Name];
      if (
        !existing ||
        !existing.timestamp ||
        !event.timestamp ||
        event.timestamp > existing.timestamp
      ) {
        grouped[Name] = event;
      }
    }
  });

  return grouped;
};

/**
 * Helper to create a weather current conditions event with result JSON.
 *
 * The result object will be stringified and included in resultJson.
 * Common fields in the result:
 * - location: Location name (e.g., "San Francisco, CA")
 * - temperature: Temperature in Celsius
 * - condition: Weather condition (e.g., "sunny", "cloudy", "rainy")
 * - humidity: Humidity percentage
 * - windSpeed: Wind speed in km/h
 *
 * @param result - Result data object that will be stringified
 * @param result.location - Location name
 * @param result.temperature - Temperature in Celsius
 * @param result.condition - Weather condition
 * @param result.humidity - Humidity percentage
 * @param result.windSpeed - Wind speed in km/h
 * @returns A partial StreamEvent for weather current conditions
 *
 * @example
 * ```typescript
 * const event = createWeatherCurrentConditionsEvent({
 *   location: "San Francisco, CA",
 *   temperature: 22,
 *   condition: "sunny",
 *   humidity: 65,
 *   windSpeed: 15,
 * });
 * ```
 */
export const createWeatherCurrentConditionsEvent = (result: {
  location?: string;
  temperature?: number;
  condition?: string;
  humidity?: number;
  windSpeed?: number;
  [key: string]: unknown;
}): Partial<StreamEvent> => {
  return createMockEvent("weather_CurrentConditions", {
    RunStatus: RunStatus.STATUS_SUCCESS,
    resultJson: JSON.stringify(result),
  });
};

/**
 * Helper to create a weather forecast update event with result JSON.
 *
 * The result object will be stringified and included in resultJson.
 * Common fields in the result:
 * - location: Location name
 * - hourly: Array of hourly forecast data
 * - daily: Array of daily forecast data
 * - alerts: Array of weather alerts
 *
 * @param result - Result data object that will be stringified
 * @param result.location - Location name
 * @param result.hourly - Array of hourly forecast data
 * @param result.daily - Array of daily forecast data
 * @param result.alerts - Array of weather alerts
 * @returns A partial StreamEvent for weather forecast update
 *
 * @example
 * ```typescript
 * const event = createWeatherForecastUpdateEvent({
 *   location: "San Francisco, CA",
 *   hourly: [
 *     { time: "2024-01-01T12:00:00Z", temperature: 22, condition: "sunny" },
 *   ],
 *   daily: [
 *     { date: "2024-01-01", high: 25, low: 15, condition: "sunny" },
 *   ],
 *   alerts: [],
 * });
 * ```
 */
export const createWeatherForecastUpdateEvent = (result: {
  location?: string;
  hourly?: unknown;
  daily?: unknown;
  alerts?: unknown;
  [key: string]: unknown;
}): Partial<StreamEvent> => {
  return createMockEvent("weather_ForecastUpdate", {
    RunStatus: RunStatus.STATUS_SUCCESS,
    resultJson: JSON.stringify(result),
  });
};

/**
 * Helper to create a weather alert event.
 *
 * @param result - Optional result data object (defaults to { alert: true })
 * @param result.alert - Whether there's an active alert (defaults to true)
 * @param result.message - Alert message
 * @returns A partial StreamEvent for weather alert
 *
 * @example
 * ```typescript
 * const event = createWeatherAlertEvent({
 *   alert: true,
 *   message: "Severe weather warning",
 * });
 * ```
 */
export const createWeatherAlertEvent = (result?: {
  alert?: boolean;
  message?: string;
  [key: string]: unknown;
}): Partial<StreamEvent> => {
  return createMockEvent("weather_Alert", {
    RunStatus: RunStatus.STATUS_SUCCESS,
    resultJson: result
      ? JSON.stringify(result)
      : JSON.stringify({ alert: true }),
  });
};

/**
 * Helper to create a weather data update event.
 *
 * @param result - Optional result data object (defaults to { updated: true })
 * @param result.updated - Whether data was updated (defaults to true)
 * @param result.timestamp - Update timestamp
 * @returns A partial StreamEvent for weather data update
 *
 * @example
 * ```typescript
 * const event = createWeatherDataUpdateEvent({
 *   updated: true,
 *   timestamp: new Date().toISOString(),
 * });
 * ```
 */
export const createWeatherDataUpdateEvent = (result?: {
  updated?: boolean;
  timestamp?: string;
  [key: string]: unknown;
}): Partial<StreamEvent> => {
  return createMockEvent("weather_DataUpdate", {
    RunStatus: RunStatus.STATUS_SUCCESS,
    resultJson: result
      ? JSON.stringify(result)
      : JSON.stringify({ updated: true }),
  });
};

/**
 * Helper to create an error event for any weather event.
 *
 * @param Name - The event name (e.g., "weather_CurrentConditions")
 * @param options - Error event options
 * @param options.message - Error message (defaults to "An error occurred")
 * @param options.resultJson - Optional custom result JSON string
 * @returns A partial StreamEvent with STATUS_ERROR
 *
 * @example
 * ```typescript
 * const errorEvent = createErrorEvent("weather_CurrentConditions", {
 *   message: "Failed to fetch weather data",
 * });
 * ```
 */
export const createErrorEvent = (
  Name: string,
  options: {
    message?: string;
    resultJson?: string;
    [key: string]: unknown;
  } = {},
): Partial<StreamEvent> => {
  return createMockEvent(Name, {
    RunStatus: RunStatus.STATUS_ERROR,
    message: options.message ?? "An error occurred",
    resultJson:
      options.resultJson ?? JSON.stringify({ state: "error", ...options }),
  });
};
