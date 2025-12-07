import { http, HttpResponse, passthrough, type HttpHandler } from "msw";
import { logger } from "../utils";
import {
  getRouteMode,
  isRouteEnabled,
  $mockConfigState,
  setRouteConfig,
} from "../stores";
import type { ResponseMode } from "../types";

/* -----------------------------------------------------------------------
  Typed response data for the handler.
----------------------------------------------------------------------- */
type ResponseData = Record<string, unknown>;

/* -----------------------------------------------------------------------
  Configuration for building a REST handler.
----------------------------------------------------------------------- */
export type RestHandlerConfig = {
  /* ---------------------------------------------------------------------
    Unique route identifier (e.g., "weather.fetch", "weather.forecast").
    Used to look up configuration in the mock config store.
    Can be a plain string - it will be validated and converted to RouteId internally.
  --------------------------------------------------------------------- */
  id: string;

  /* ---------------------------------------------------------------------
    HTTP method (get, post, put, delete, patch, etc.).
  --------------------------------------------------------------------- */
  method: "get" | "post" | "put" | "delete" | "patch" | "head" | "options";

  /* ---------------------------------------------------------------------
    URL path pattern. Can include MSW path parameters (e.g., "/api/users/:id").
  --------------------------------------------------------------------- */
  path: string;

  /* ---------------------------------------------------------------------
    Response variant functions keyed by response mode.
    Each variant receives the request and returns an HttpResponse.
    Handlers are not required to support all modes; unsupported modes
    will fall back to "success" if available.
  --------------------------------------------------------------------- */
  variants: Partial<
    Record<
      ResponseMode,
      (
        req: Request,
      ) => HttpResponse<ResponseData> | Promise<HttpResponse<ResponseData>>
    >
  >;

  /* ---------------------------------------------------------------------
    Optional label for display in the control panel.
  --------------------------------------------------------------------- */
  label?: string;
};

/**
 * MSW REST handler builder.
 *
 * The handler will:
 * 1. Check if mocking is enabled (global + route-level)
 * 2. If disabled, call req.passthrough()
 * 3. If enabled, read the current response mode from the store
 * 4. Call the appropriate variant function, falling back to "success" if needed
 * 5. Optionally log the request if logRequests is enabled
 *
 * This ensures all handlers follow the same pattern and respect the
 * centralised configuration.
 *
 * @param config - Handler configuration
 * @param config.id - Unique route identifier (e.g., "weather.fetch", "weather.forecast")
 * @param config.method - HTTP method (get, post, put, delete, etc.)
 * @param config.path - URL path pattern (can include MSW path parameters)
 * @param config.variants - Response variant functions keyed by response mode
 * @param config.label - Optional label for display in the control panel
 * @returns An MSW HttpHandler that respects the mock configuration store
 *
 * @example
 * ```typescript
 * export const fetchWeatherHandler = buildRestHandler({
 *   id: "weather.fetch",
 *   method: "get",
 *   path: "/api/weather",
 *   variants: {
 *     success: () => HttpResponse.json({
 *       location: "San Francisco, CA",
 *       temperature: 22,
 *       condition: "sunny",
 *     }),
 *     error: () => HttpResponse.json({ error: "Failed to fetch weather" }, { status: 500 }),
 *   },
 * });
 * ```
 */
export const buildRestHandler = (config: RestHandlerConfig): HttpHandler => {
  const { method, path, variants, label } = config;

  const id = config.id;
  const registerRoute = () => {
    const state = $mockConfigState.get();
    if (!state.routes[id]) {
      setRouteConfig(id, {
        enabled: true,
        mode: "success",
        label,
        title: id,
      });
    }
  };

  return http[method](path, async ({ request }) => {
    registerRoute();

    logger.info(
      `[MSW] Handler matched: ${method.toUpperCase()} ${path} (${id}) - Request URL: ${request.url}`,
    );

    if (!isRouteEnabled(id)) {
      logger.info(
        `[MSW] Handler matched but mocking disabled for ${id}, passthrough`,
      );
      return passthrough();
    }

    const mode = getRouteMode(id);

    logger.info(
      `[MSW] ${method.toUpperCase()} ${path} (${id}) - Mode: ${mode}`,
    );

    let variantFn = variants[mode];

    // Fallback to "success" if the requested mode isn't supported
    if (!variantFn && mode !== "success") {
      variantFn = variants.success;
      if (variantFn) {
        logger.warn(
          `[MSW] Mode "${mode}" not supported for ${id}, falling back to "success"`,
        );
      }
    }

    if (!variantFn) {
      logger.warn(`[MSW] No variant available for ${id}, passthrough`);
      return passthrough();
    }

    try {
      const response = await variantFn(request);
      return response;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      logger.error(`[MSW] Error in handler ${id}:`, error);

      // Return error response instead of passthrough to prevent console errors when backend is unavailable
      return HttpResponse.json(
        {
          error: "Mock handler error",
          message: errorMessage,
        },
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    }
  });
};
