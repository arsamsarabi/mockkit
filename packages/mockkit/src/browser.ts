import { setupWorker } from "msw/browser";
import type { HttpHandler } from "msw";
import { logger } from "./utils";
import { setScenario } from "./stores";
import { createUnhandledRequestWarning } from "./utils";

/* -----------------------------------------------------------------------
  Options for starting the MSW worker in browser environments.
----------------------------------------------------------------------- */
export type StartMockWorkerOptions = {
  /* ---------------------------------------------------------------------
    Array of MSW handlers to use for mocking requests.
    Users must provide their own handlers created with buildRestHandler().
  --------------------------------------------------------------------- */
  handlers: HttpHandler[];

  /* ---------------------------------------------------------------------
    Initial scenario to apply when the worker starts.
    If not provided, the store will use its default state.
  --------------------------------------------------------------------- */
  initialScenario?: string;

  /* ---------------------------------------------------------------------
    Whether to suppress MSW's default startup messages.
    Defaults to false (show messages).
  --------------------------------------------------------------------- */
  quiet?: boolean;
};

/**
 * Start the MSW browser worker with registered handlers.
 *
 * This function:
 * 1. Initializes the MSW worker with the provided handlers
 * 2. Applies the initial scenario if provided
 * 3. Starts the worker and returns the worker API
 * 4. Handles initialization errors gracefully
 *
 * This should be called before rendering the React app to avoid
 * race conditions with API requests.
 *
 * @param options - Configuration options
 * @param options.handlers - Array of MSW handlers to use for mocking requests
 * @param options.initialScenario - Initial scenario to apply when the worker starts
 * @param options.quiet - Whether to suppress MSW's default startup messages (defaults to false)
 * @returns A promise that resolves to the MSW worker API
 *
 * @example
 * ```typescript
 * import { handlers } from "./mocks/handlers";
 * import "./mocks/scenarios"; // Register your scenarios
 *
 * const bootstrapApp = async () => {
 *   if (import.meta.env.DEV) {
 *     await startMockWorker({
 *       handlers,
 *       initialScenario: "success", // Use a scenario you've registered
 *       quiet: false,
 *     });
 *   }
 *   // Render app after worker is ready
 *   ReactDOM.createRoot(...).render(<App />);
 * };
 * ```
 */
export const startMockWorker = async (
  options: StartMockWorkerOptions,
): Promise<Awaited<ReturnType<typeof setupWorker>>> => {
  const { handlers, initialScenario, quiet = false } = options;

  if (!handlers || handlers.length === 0) {
    throw new Error(
      "Failed to set up MSW: No handlers provided. You must provide at least one handler.",
    );
  }

  try {
    const worker = setupWorker(...handlers);

    if (initialScenario) {
      setScenario(initialScenario);
      if (!quiet) {
        logger.info(`[MSW] Applied initial scenario: ${initialScenario}`);
      }
    }

    await worker.start({
      onUnhandledRequest: createUnhandledRequestWarning,
      quiet,
      serviceWorker: {
        url: "/mockServiceWorker.js",
        options: {
          scope: "/",
        },
      },
    });

    if (!quiet) {
      logger.info(`[MSW] Worker started with ${handlers.length} handler(s)`);
    }

    return worker;
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? `Failed to set up MSW: ${error.message}`
        : `Failed to set up MSW: ${String(error)}`;
    const setupError = error instanceof Error ? error : new Error(errorMessage);
    logger.error("[MSW] Failed to start worker:", setupError);
    throw setupError;
  }
};
