import { logger } from "./logger";

/**
 * Custom handler for unhandled MSW requests that provides human-readable warnings.
 *
 * This function can be used as the onUnhandledRequest callback in both:
 * - browser: worker.start({ onUnhandledRequest: createUnhandledRequestWarning })
 * - node: server.listen({ onUnhandledRequest: createUnhandledRequestWarning })
 *
 * It provides clear, actionable warnings that help developers understand:
 * - What request wasn't handled
 * - How to add a handler for it
 * - Alternative options if they need real backend responses
 *
 * @param request - The unhandled request object
 * @param mswPrint - MSW's print utility object with warning() and error() methods
 * @returns void
 *
 * @example
 * ```typescript
 * await worker.start({
 *   onUnhandledRequest: createUnhandledRequestWarning,
 * });
 * ```
 */
export const createUnhandledRequestWarning = (
  request: globalThis.Request,
  mswPrint: { warning(): void; error(): void },
): void => {
  const url = new URL(request.url);
  const method = request.method;
  const path = url.pathname + url.search;

  logger.warn(
    `[MSW] Unhandled ${method} request to ${path}\n` +
      `  This request doesn't match any registered MSW handler.\n` +
      `  To mock this endpoint:\n` +
      `  1. Create a handler using buildRestHandler()\n` +
      `  2. Add it to your handlers array\n` +
      `  Or ensure the backend is running if you need real responses.`,
  );

  mswPrint.warning();
};
