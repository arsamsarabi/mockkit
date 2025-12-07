import type { ScenarioConfig, StreamEventSequence } from "../types";
import { logger } from "./logger";

/**
 * Validates a scenario configuration.
 *
 * @param name - The scenario name
 * @param config - The scenario configuration to validate
 * @returns Validation result with isValid flag and optional error message
 */
export const validateScenarioConfig = (
  name: unknown,
  config: unknown,
): { isValid: boolean; error?: string } => {
  if (typeof name !== "string" || name.trim().length === 0) {
    return {
      isValid: false,
      error: "Scenario name must be a non-empty string",
    };
  }

  if (!config || typeof config !== "object") {
    return {
      isValid: false,
      error: "Scenario config must be an object",
    };
  }

  const scenarioConfig = config as Partial<ScenarioConfig>;

  if (!scenarioConfig.title || typeof scenarioConfig.title !== "string") {
    return {
      isValid: false,
      error: "Scenario config must have a non-empty title string",
    };
  }

  if (scenarioConfig.routes && typeof scenarioConfig.routes === "object") {
    for (const [routeId, routeConfig] of Object.entries(
      scenarioConfig.routes,
    )) {
      if (routeConfig && typeof routeConfig === "object") {
        if (routeConfig.mode !== undefined) {
          const validModes = ["success", "error", "empty", "slow", "offline"];
          if (!validModes.includes(routeConfig.mode)) {
            return {
              isValid: false,
              error: `Invalid response mode "${routeConfig.mode}" for route "${routeId}". Must be one of: ${validModes.join(", ")}`,
            };
          }
        }

        if (
          routeConfig.enabled !== undefined &&
          typeof routeConfig.enabled !== "boolean"
        ) {
          return {
            isValid: false,
            error: `Route config "enabled" must be a boolean for route "${routeId}"`,
          };
        }
      }
    }
  }

  return { isValid: true };
};

/**
 * Validates a stream event sequence configuration.
 *
 * @param name - The sequence name
 * @param config - The sequence configuration to validate
 * @returns Validation result with isValid flag and optional error message
 */
export const validateStreamSequenceConfig = (
  name: unknown,
  config: unknown,
): { isValid: boolean; error?: string } => {
  if (typeof name !== "string" || name.trim().length === 0) {
    return {
      isValid: false,
      error: "Stream sequence name must be a non-empty string",
    };
  }

  if (!config || typeof config !== "object") {
    return {
      isValid: false,
      error: "Stream sequence config must be an object",
    };
  }

  const sequenceConfig = config as Partial<StreamEventSequence>;

  if (!sequenceConfig.title || typeof sequenceConfig.title !== "string") {
    return {
      isValid: false,
      error: "Stream sequence config must have a non-empty title string",
    };
  }

  if (!Array.isArray(sequenceConfig.events)) {
    return {
      isValid: false,
      error: "Stream sequence config must have an events array",
    };
  }

  for (let i = 0; i < sequenceConfig.events.length; i++) {
    const eventConfig = sequenceConfig.events[i];
    if (!eventConfig || typeof eventConfig !== "object") {
      return {
        isValid: false,
        error: `Event at index ${i} must be an object`,
      };
    }

    if (eventConfig.delay !== undefined) {
      if (typeof eventConfig.delay !== "number" || eventConfig.delay < 0) {
        return {
          isValid: false,
          error: `Event at index ${i} has invalid delay. Must be a non-negative number`,
        };
      }
    }

    if (!eventConfig.event || typeof eventConfig.event !== "object") {
      return {
        isValid: false,
        error: `Event at index ${i} must have an "event" property that is an object`,
      };
    }
  }

  return { isValid: true };
};

/**
 * Validates and logs warnings for invalid configurations.
 * This is a helper that validates and optionally logs errors.
 *
 * @param validation - The validation result
 * @param context - Context string for error messages (e.g., "addScenario")
 * @returns true if valid, false otherwise
 */
export const validateAndLog = (
  validation: { isValid: boolean; error?: string },
  context: string,
): boolean => {
  if (!validation.isValid && validation.error) {
    logger.error(`[MSW] Validation error in ${context}: ${validation.error}`);
    return false;
  }
  return true;
};
