import { setupServer, type SetupServerApi } from "msw/node";
import type { HttpHandler } from "msw";
import { logger } from "./utils";
import { setScenario } from "./stores";

/* -----------------------------------------------------------------------
  Options for setting up the MSW server in Node/testing environments.
----------------------------------------------------------------------- */
export type SetupMockServerOptions = {
  /* ---------------------------------------------------------------------
    Array of MSW handlers to use for mocking requests.
    Users must provide their own handlers created with buildRestHandler().
  --------------------------------------------------------------------- */
  handlers: HttpHandler[];

  /* ---------------------------------------------------------------------
    Initial scenario to apply when the server is set up.
    If not provided, the store will use its default state.
  --------------------------------------------------------------------- */
  initialScenario?: string;
};

/**
 * Set up the MSW Node server with registered handlers.
 *
 * This function:
 * 1. Initializes the MSW server with the provided handlers
 * 2. Applies the initial scenario if provided
 * 3. Returns the server API for test lifecycle management
 *
 * The returned server should be used in test setup files.
 *
 * @param options - Configuration options
 * @param options.handlers - Array of MSW handlers to use for mocking requests
 * @param options.initialScenario - Initial scenario to apply when the server is set up
 * @returns The MSW server API for test lifecycle management
 *
 * @example
 * ```typescript
 * // In vitest.setup.ts or jest.setup.ts
 * import { setupMockServer } from "@arsams/mockkit/node";
 * import { handlers } from "./mocks/handlers";
 * import "./mocks/scenarios"; // Register your scenarios
 *
 * const server = setupMockServer({ handlers, initialScenario: "success" });
 *
 * beforeAll(() => server.listen({ onUnhandledRequest: "bypass" }));
 * afterEach(() => server.resetHandlers());
 * afterAll(() => server.close());
 * ```
 */
export const setupMockServer = (
  options: SetupMockServerOptions,
): SetupServerApi => {
  const { handlers, initialScenario } = options;

  if (!handlers || handlers.length === 0) {
    throw new Error(
      "Failed to set up MSW: No handlers provided. You must provide at least one handler.",
    );
  }

  try {
    const server = setupServer(...handlers);

    if (initialScenario) {
      setScenario(initialScenario);
      logger.info(`[MSW] Applied initial scenario: ${initialScenario}`);
    }

    logger.info(`[MSW] Server set up with ${handlers.length} handler(s)`);

    return server;
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? `Failed to set up MSW: ${error.message}`
        : `Failed to set up MSW: ${String(error)}`;
    const setupError = error instanceof Error ? error : new Error(errorMessage);
    logger.error("[MSW] Failed to set up server:", setupError);
    throw setupError;
  }
};
