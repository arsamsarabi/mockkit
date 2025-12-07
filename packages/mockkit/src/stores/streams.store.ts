import { atom } from "nanostores";
import { persistentAtom } from "@nanostores/persistent";
import type { StreamEventSequence } from "../types";
import {
  validateStreamSequenceConfig,
  validateAndLog,
} from "../utils/validation";
import { logger } from "../utils";

/* -----------------------------------------------------------------------
  Stream event sequence registry store using nanostores.
  This is a reactive store that holds all registered stream sequences.
  Sequences are code-defined and not persisted.
----------------------------------------------------------------------- */
const $streams = atom<Record<string, StreamEventSequence>>({});

export const $streamEventSequences = $streams;

/* -----------------------------------------------------------------------
  Currently active stream sequence store.
  This tracks which stream sequence is currently active and is persisted.
----------------------------------------------------------------------- */
const STREAM_STORAGE_KEY = "mockkit-active-stream-sequence";

const createActiveStreamSequenceStore = () => {
  const isBrowser =
    typeof window !== "undefined" && typeof window.localStorage !== "undefined";

  if (isBrowser) {
    return persistentAtom<string | null>(STREAM_STORAGE_KEY, null, {
      encode: (value: string | null) => JSON.stringify(value),
      decode: (value: string) => {
        try {
          return JSON.parse(value);
        } catch (error) {
          logger.warn(
            "Failed to decode persisted active stream sequence:",
            error,
          );
          return null;
        }
      },
    });
  }

  return atom<string | null>(null);
};

export const $activeStream = createActiveStreamSequenceStore();

/**
 * Set the active stream event sequence.
 */
export const setActiveStreamSequence = (name: string | null): void => {
  $activeStream.set(name);
};

/**
 * Clear the currently active stream event sequence.
 */
export const clearActiveStreamSequence = (): void => {
  $activeStream.set(null);
};

/**
 * Register a new stream event sequence in the registry.
 *
 * When a sequence is added, it's automatically available in the mock config store.
 * The store will be updated to include the new sequence in its state.
 *
 * @param name - The sequence name (e.g., "configureRunSuccess", "fullWorkflow")
 * @param config - The sequence configuration
 * @param config.description - Optional human-readable description
 * @param config.events - Array of events to emit, optionally with delays
 *
 * @example
 * ```typescript
 * addStreamSequence("weatherCurrentConditions", {
 *   title: "Current Weather Conditions",
 *   description: "Weather report with current conditions",
 *   events: [
 *     {
 *       event: createWeatherCurrentConditionsEvent({
 *         location: "San Francisco, CA",
 *         temperature: 22,
 *         condition: "sunny",
 *       }),
 *     },
 *   ],
 * });
 * ```
 */
export const addStreamSequence = (
  name: string,
  config: StreamEventSequence,
): void => {
  const validation = validateStreamSequenceConfig(name, config);
  if (!validateAndLog(validation, "addStreamSequence")) {
    throw new Error(
      `Invalid stream sequence configuration${name ? ` for "${name}"` : ""}: ${validation.error || "Unknown validation error"}`,
    );
  }

  $streams.set({
    ...$streams.get(),
    [name]: config,
  });
};

/**
 * Get a stream event sequence by name.
 *
 * @param name - The sequence name
 * @returns The sequence configuration or undefined if not found
 *
 * @example
 * ```typescript
 * const sequence = getStreamSequence("configureRunSuccess");
 * ```
 */
export const getStreamSequence = (
  name: string,
): StreamEventSequence | undefined => {
  return $streams.get()[name];
};

/**
 * Get all registered stream event sequences.
 *
 * @returns A record of all sequences keyed by name
 *
 * @example
 * ```typescript
 * const allSequences = getAllStreamSequences();
 * // Returns: { configureRunSuccess: {...}, fullWorkflow: {...}, ... }
 * ```
 */
export const getAllStreamSequences = (): Record<
  string,
  StreamEventSequence
> => {
  return $streams.get();
};
