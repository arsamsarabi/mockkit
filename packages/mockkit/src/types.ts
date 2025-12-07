/* -----------------------------------------------------------------------
  Core, implementation-agnostic types for the MSW mocking package.
  These types are intentionally minimal and are expected to evolve as we
  add more mocked endpoints (starting with auto-prep configure run).
----------------------------------------------------------------------- */
export type ResponseMode = "success" | "error" | "empty" | "slow" | "offline";

/* -----------------------------------------------------------------------
  Per-route configuration stored in the mock config store.
  This is deliberately small; new fields can be added as we discover
  common needs across endpoints.
----------------------------------------------------------------------- */
export type RouteConfig = {
  /* ---------------------------------------------------------------------
    A human-readable title for the route.
  --------------------------------------------------------------------- */
  title: string;

  /* ---------------------------------------------------------------------
    Optional human-readable description for documentation / UI.
  --------------------------------------------------------------------- */
  description?: string;

  /* ---------------------------------------------------------------------
    Whether mocking is enabled for this specific route.
    When false, handlers should typically call `req.passthrough()`.
  --------------------------------------------------------------------- */
  enabled: boolean;

  /* ---------------------------------------------------------------------
    The current response mode for this route.
    Not all handlers are required to support every mode; unsupported
    modes can be treated as "success" or another sensible default.
  --------------------------------------------------------------------- */
  mode: ResponseMode;

  /* ---------------------------------------------------------------------
    Optional per-route notes or labels for display in the control panel.
    This has no effect on behavior and can be used purely for UX.
  --------------------------------------------------------------------- */
  label?: string;
};

/* -----------------------------------------------------------------------
  Scenario configuration describes how multiple routes should be set up
  when a named scenario is activated.
----------------------------------------------------------------------- */
export type ScenarioConfig = {
  /* ---------------------------------------------------------------------
    A human-readable title for the scenario.
  --------------------------------------------------------------------- */
  title: string;

  /* ---------------------------------------------------------------------
    Optional human-readable description for documentation / UI.
  --------------------------------------------------------------------- */
  description?: string;

  /* ---------------------------------------------------------------------
    Per-route overrides that will be applied when the scenario is set.
    These are partial so that scenarios can choose to override only a
    subset of fields (e.g. just the mode).
  --------------------------------------------------------------------- */
  routes?: Record<string, Partial<RouteConfig>>;
};

/* -----------------------------------------------------------------------
  Stream event sequence configuration for simulating stream events.
  
  A sequence defines a series of events that can be emitted over time,
  useful for testing different workflow states or simulating real-time
  data updates (e.g., weather monitoring, live data feeds).
----------------------------------------------------------------------- */
export type StreamEventSequence<
  TEvent = import("./utils/streamEvents").StreamEvent,
> = {
  /* ---------------------------------------------------------------------
    A human-readable title for the stream event sequence.
  --------------------------------------------------------------------- */
  title: string;

  /* ---------------------------------------------------------------------
    Optional human-readable description for documentation / UI.
  --------------------------------------------------------------------- */
  description?: string;

  /* ---------------------------------------------------------------------
    Array of events to emit, optionally with delays.
    Events are emitted in order, with optional delays between them.
  --------------------------------------------------------------------- */
  events: Array<{
    /* ---------------------------------------------------------------------
      Delay in milliseconds before emitting this event.
      If not specified, the event is emitted immediately after the previous one.
    --------------------------------------------------------------------- */
    delay?: number;

    /* ---------------------------------------------------------------------
      The stream event to emit.
      This is a generic type that users can customize for their own event types.
    --------------------------------------------------------------------- */
    event: Partial<TEvent>;
  }>;
};

/* -----------------------------------------------------------------------
  Shape of the central mock configuration store.
  This focuses on the minimal set of global and per-route properties
  needed by the rest of the package.
----------------------------------------------------------------------- */
export type MockConfigState = {
  /* ---------------------------------------------------------------------
    Whether the control panel is open.
  --------------------------------------------------------------------- */
  isOpen: boolean;

  /* ---------------------------------------------------------------------
    Global switch to enable/disable mocking entirely.
  --------------------------------------------------------------------- */
  enabled: boolean;

  /* ---------------------------------------------------------------------
    Optional request logging flag. Handlers and bootstrap functions
    can use this to emit debug output when helpful.
  --------------------------------------------------------------------- */
  logRequests: boolean;

  /* ---------------------------------------------------------------------
    Per-route configuration keyed by route identifier.
  --------------------------------------------------------------------- */
  routes: Record<string, RouteConfig>;
};
