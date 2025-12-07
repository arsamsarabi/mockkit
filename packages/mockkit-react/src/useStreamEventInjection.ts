import { useEffect, useRef } from "react";
import { useStore } from "@nanostores/react";
import {
  logger,
  type StreamEventMap,
  createStreamEvent,
  getStreamSequence,
  $streamEventSequences,
  $activeStream,
} from "@arsams/mockkit";
import { useStore as useMockStore } from "./hooks";

/**
 * React hook that injects stream events into Redux when a stream sequence is active.
 *
 * This hook watches the `activeStream` from the MSW mock config store and
 * automatically plays back the events from that sequence. Events are injected into
 * Redux via `setStreamEvents`, which mimics the behavior of the real
 * gRPC-web stream.
 *
 * The hook handles:
 * - Playing events in sequence with optional delays
 * - Cleaning up timers when the sequence changes or component unmounts
 * - Logging events when `logRequests` is enabled in the mock config
 *
 * This hook should be used at the application root level (e.g., in App.tsx) to
 * ensure stream events are injected whenever MSW is active and a sequence is set.
 *
 * @example
 * ```typescript
 * function App() {
 *   useStreamEventInjection();
 *   // ... rest of app
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SetStreamEventsFn = ((events: StreamEventMap) => void) | undefined;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GetStreamEventsFn = (() => StreamEventMap | undefined) | undefined;

export const useStreamEventInjection = (options?: {
  setStreamEvents?: SetStreamEventsFn;
  getStreamEvents?: GetStreamEventsFn;
}): void => {
  const activeSequenceName = useStore($activeStream);
  const streamEventSequences = useStore($streamEventSequences);
  const enabled = useMockStore((state) => state.enabled);
  const setStreamEvents = options?.setStreamEvents;
  const getStreamEvents = options?.getStreamEvents;
  const currentStreamEvents = getStreamEvents?.() ?? undefined;

  const timerRefs = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const currentStreamEventsRef = useRef<StreamEventMap | undefined>(
    currentStreamEvents,
  );

  useEffect(() => {
    currentStreamEventsRef.current = currentStreamEvents;
  }, [currentStreamEvents]);

  useEffect(() => {
    timerRefs.current.forEach((timer) => clearTimeout(timer));
    timerRefs.current = [];

    if (!enabled || !activeSequenceName) {
      return;
    }

    const sequence = getStreamSequence(activeSequenceName);
    if (!sequence) {
      logger.error(
        `[MSW] Stream sequence "${activeSequenceName}" not found in registry. ` +
          `Available sequences: ${Object.keys(streamEventSequences).join(", ") || "none"}`,
      );
      return;
    }

    logger.info(`[MSW] Starting stream sequence: "${activeSequenceName}"`);
    if (sequence.description) {
      logger.info(`[MSW] Description: ${sequence.description}`);
    }
    logger.info(`[MSW] Events to play: ${sequence.events.length}`);

    let cumulativeDelay = 0;

    sequence.events.forEach((eventConfig, index) => {
      if (eventConfig.delay) {
        cumulativeDelay += eventConfig.delay;
      }

      const timer = setTimeout(() => {
        const newEvent = createStreamEvent([eventConfig.event]);

        logger.info(
          `[MSW] Injecting stream event ${index + 1}/${sequence.events.length} ` +
            `(: ${eventConfig.event.Name || "unknown"})`,
        );

        // Merge with existing stream events to preserve events from other sources
        // Use ref to get the latest state without causing effect re-runs
        const mergedEvents: StreamEventMap = {
          ...(currentStreamEventsRef.current || {}),
          ...newEvent,
        };

        if (setStreamEvents) {
          setStreamEvents(mergedEvents);
        } else {
          logger.warn(
            "[MSW] useStreamEventInjection: Redux hooks not provided. " +
              "Events are logged but not injected into store. " +
              "Provide setStreamEvents and getStreamEvents options to enable injection.",
          );
        }
      }, cumulativeDelay);

      timerRefs.current.push(timer);
    });

    if (sequence.events.length > 0) {
      const totalDelay = cumulativeDelay;
      logger.info(
        `[MSW] Stream sequence "${activeSequenceName}" scheduled. ` +
          `Total duration: ${totalDelay}ms`,
      );
    }

    return () => {
      timerRefs.current.forEach((timer) => clearTimeout(timer));
      timerRefs.current = [];
      if (activeSequenceName) {
        logger.info(`[MSW] Stream sequence "${activeSequenceName}" stopped`);
      }
    };
  }, [
    activeSequenceName,
    streamEventSequences,
    enabled,
    setStreamEvents,
    getStreamEvents,
  ]);
};
