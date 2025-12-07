# @arsams/mockkit

Framework-agnostic toolkit for API mocking with [MSW](https://mswjs.io/). Provides a centralized, controllable mocking system that works in any JavaScript/TypeScript environment.

For React integrations (hooks and control panel components), see [@arsams/mockkit-react](../mokkit-react/README.md).

## Features

- **Framework-agnostic core** - Works in browser, Node.js, or any JS/TS environment
- **Centralized configuration** - Single source of truth for all mocking behavior
- **Response variants** - Support for success, error, empty, slow, and offline modes
- **Scenarios** - Group multiple route configurations together
- **Tree-shakeable** - Import only what you need
- **Type-safe** - Full TypeScript support
- **Zero dependencies** (except MSW) - Minimal bundle size

## Installation

```bash
pnpm install @arsams/mockkit msw
```

For React support, install the separate React package:

```bash
pnpm install @arsams/mockkit-react @arsams/mockkit msw react react-dom
```

## Quick Start

**Important:** This library does not provide default handlers, scenarios, or stream sequences. You must create and register your own before using the library.

### 1. Create Handlers

```typescript
// src/mocks/handlers.ts
import { buildRestHandler } from "@arsams/mockkit";
import { HttpResponse } from "msw";

export const fetchWeatherHandler = buildRestHandler({
  id: "weather.fetch",
  method: "get",
  path: "/api/weather",
  label: "Fetch Weather",
  variants: {
    success: () =>
      HttpResponse.json({
        location: "San Francisco, CA",
        temperature: 22,
        condition: "sunny",
        humidity: 65,
        windSpeed: 15,
      }),
    error: () =>
      HttpResponse.json(
        { error: "Failed to fetch weather data" },
        { status: 500 },
      ),
    empty: () => HttpResponse.json({}),
  },
});

export const handlers = [fetchWeatherHandler];
```

**Note:** You must export your handlers array and import it in your setup files (see steps 2 and 3 below).

### 2. Register Scenarios and Stream Sequences (Optional)

```typescript
// src/mocks/scenarios.ts
import { addScenario } from "@arsams/mockkit";

// Register scenarios before initializing the worker/server
addScenario("success", {
  title: "All Success",
  routes: {
    "weather.fetch": { mode: "success" },
  },
});

addScenario("errorState", {
  title: "All Errors",
  routes: {
    "weather.fetch": { mode: "error" },
  },
});
```

```typescript
// src/mocks/streamSequences.ts
import { addStreamSequence } from "@arsams/mockkit";
import { createMockEvent } from "@arsams/mockkit";

// Register stream sequences before initializing the worker/server
addStreamSequence("weatherCurrentConditions", {
  title: "Current Weather Conditions",
  events: [
    {
      event: createMockEvent("weather_CurrentConditions", {
        RunStatus: 0,
        resultJson: JSON.stringify({
          temperature: 22,
          condition: "sunny",
          location: "San Francisco, CA",
        }),
      }),
    },
  ],
});
```

### 3. Browser Setup

```typescript
// src/mocks/browser.ts
import { startMockWorker } from "@arsams/mockkit/browser";
import { handlers } from "./handlers";
// Import your scenarios and stream sequences to register them
import "./scenarios";
import "./streamSequences";

export async function initMocks() {
  if (import.meta.env.DEV) {
    await startMockWorker({
      handlers,
      // Optional: apply a scenario you've registered
      initialScenario: "success",
      quiet: false,
    });
  }
}
```

```typescript
// main.tsx
import { initMocks } from "./mocks/browser";

initMocks().then(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
});
```

### 4. Node/Test Setup

```typescript
// vitest.setup.ts or jest.setup.ts
import { setupMockServer } from "@arsams/mockkit/node";
import { handlers } from "./mocks/handlers";
// Import your scenarios and stream sequences to register them
import "./mocks/scenarios";
import "./mocks/streamSequences";

const server = setupMockServer({
  handlers,
  // Optional: apply a scenario you've registered
  initialScenario: "success",
});

beforeAll(() => server.listen({ onUnhandledRequest: "bypass" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

### 5. Use in Your App

```typescript
// Framework-agnostic usage
import { $mockConfigState, setRouteMode } from "@arsams/mockkit";

// Get current state
const state = $mockConfigState.get();
console.log(state.enabled); // true

// Change response mode
setRouteMode("weather.fetch", "error");

// Subscribe to changes
import { onMount } from "nanostores";
const unsubscribe = onMount($mockConfigState, () => {
  console.log("Store updated:", $mockConfigState.get());
});
```

### 6. React Integration (Optional)

If you're using React, install and use `@arsams/mockkit-react`:

```typescript
// Install: pnpm install @arsams/mockkit-react
import { useStore, MSWControlPanel } from "@arsams/mockkit-react";

function App() {
  const enabled = useStore((state) => state.enabled);
  
  return (
    <>
      <YourApp />
      {import.meta.env.DEV && <MSWControlPanel />}
    </>
  );
}
```

See the [@arsams/mockkit-react documentation](../mokkit-react/README.md) for more details.

## Core Concepts

### Response Modes

Each handler can respond in multiple modes:

- `success` - Happy-path response with realistic data
- `error` - Error response (4xx/5xx)
- `empty` - Success response with no data
- `slow` - Delayed response for testing loading states
- `offline` - Simulated network failure

### Scenarios

Scenarios group multiple route configurations together:

```typescript
import { addScenario } from "@arsams/mockkit";

addScenario("errorState", {
  title: "All Errors",
  routes: {
    "weather.fetch": { mode: "error" },
    "weather.forecast": { mode: "error" },
  },
});

// Apply scenario
import { setScenario } from "@arsams/mockkit";
setScenario("errorState");
```

### Route Configuration

Routes are automatically registered when handlers are accessed. You can configure them programmatically:

```typescript
import { setRouteConfig, enableRoute, disableRoute } from "@arsams/mockkit";

// Configure a route
setRouteConfig("weather.fetch", {
  enabled: true,
  mode: "error",
  label: "Fetch Weather",
});

// Enable/disable routes
enableRoute("weather.fetch");
disableRoute("weather.forecast");
```

## API Reference

### Core Exports (`@arsams/mockkit`)

#### Store and State Management

- `$mockConfigState` - Framework-agnostic store instance (nanostores atom)
- `$scenarios` - Store containing all registered scenarios
- `$currentScenario` - Store containing the currently active scenario name (or null)
- `$streamEventSequences` - Store containing all registered stream sequences
- `$activeStream` - Store containing the currently active stream sequence name (or null)

#### Store Actions

- `setGlobalEnabled(enabled: boolean)` - Enable/disable all mocking
- `setLogRequests(enabled: boolean)` - Enable/disable request logging
- `setRouteMode(routeId: string, mode: ResponseMode)` - Set response mode for a route
- `enableRoute(routeId: string)` - Enable a specific route
- `disableRoute(routeId: string)` - Disable a specific route
- `setRouteConfig(routeId: string, config: Partial<RouteConfig>)` - Configure a route
- `getRouteMode(routeId: string)` - Get the current response mode for a route
- `isRouteEnabled(routeId: string)` - Check if a route is enabled
- `getRouteConfig(routeId: string)` - Get the full configuration for a route

#### Scenario Management

- `addScenario(name: string, config: ScenarioConfig)` - Register a scenario (must be called before `startMockWorker` or `setupMockServer`)
- `getScenario(name: string)` - Get a scenario by name
- `getAllScenarios()` - Get all registered scenarios
- `setScenario(name: string)` - Apply a registered scenario
- `clearScenario()` - Clear the current scenario

#### Stream Sequence Management

- `addStreamSequence(name: string, config: StreamEventSequence)` - Register a stream sequence (must be called before `startMockWorker` or `setupMockServer`)
- `getStreamSequence(name: string)` - Get a stream sequence by name
- `getAllStreamSequences()` - Get all registered stream sequences
- `setActiveStreamSequence(name: string | null)` - Set the active stream sequence
- `clearActiveStreamSequence()` - Clear the active stream sequence

#### Handler Builders

- `buildRestHandler(config: RestHandlerConfig)` - Build an MSW REST handler

#### Utilities

- `logger` - Logger instance for logging (respects `logRequests` setting)
- `print` - Convenience logger methods (info, warn, error, system.*)
- `createUnhandledRequestWarning` - Function for handling unhandled MSW requests
- `createMockEvent`, `createStreamEvent`, `createWeatherCurrentConditionsEvent`, etc. - Stream event creation utilities

#### Types

- `ResponseMode` - Type for response modes: "success" | "error" | "empty" | "slow" | "offline"
- `RouteConfig` - Type for route configuration
- `ScenarioConfig` - Type for scenario configuration
- `StreamEventSequence` - Type for stream event sequence configuration
- `MockConfigState` - Type for the mock config store state

### Browser Exports (`@arsams/mockkit/browser`)

- `startMockWorker(options: StartMockWorkerOptions)` - Start MSW worker in browser
  - `options.handlers` - Array of MSW handlers (required)
  - `options.initialScenario?` - Initial scenario to apply (optional)
  - `options.quiet?` - Suppress MSW startup messages (optional, default: false)

### Node Exports (`@arsams/mockkit/node`)

- `setupMockServer(options: SetupMockServerOptions)` - Setup MSW server for Node/testing
  - `options.handlers` - Array of MSW handlers (required)
  - `options.initialScenario?` - Initial scenario to apply (optional)


## Examples

### Complete Example

Here's a complete example showing how to set up handlers, scenarios, and stream sequences:

```typescript
// src/mocks/handlers.ts
import { buildRestHandler } from "@arsams/mockkit";
import { HttpResponse } from "msw";

export const fetchWeatherHandler = buildRestHandler({
  id: "weather.fetch",
  method: "get",
  path: "/api/weather",
  variants: {
    success: () =>
      HttpResponse.json({
        location: "San Francisco, CA",
        temperature: 22,
        condition: "sunny",
      }),
    error: () =>
      HttpResponse.json({ error: "Failed to fetch weather" }, { status: 500 }),
  },
});

export const handlers = [fetchWeatherHandler];
```

```typescript
// src/mocks/scenarios.ts
import { addScenario } from "@arsams/mockkit";

addScenario("success", {
  title: "All Success",
  routes: {
    "weather.fetch": { mode: "success" },
  },
});

addScenario("errorState", {
  title: "All Errors",
  routes: {
    "weather.fetch": { mode: "error" },
  },
});
```

```typescript
// src/mocks/streamSequences.ts
import { addStreamSequence } from "@arsams/mockkit";
import { createMockEvent } from "@arsams/mockkit";

addStreamSequence("weatherCurrentConditions", {
  title: "Current Weather Conditions",
  events: [
    {
      event: createMockEvent("weather_CurrentConditions", {
        RunStatus: 0,
        resultJson: JSON.stringify({
          location: "San Francisco, CA",
          temperature: 22,
          condition: "sunny",
        }),
      }),
    },
  ],
});
```

```typescript
// src/mocks/browser.ts
import { startMockWorker } from "@arsams/mockkit/browser";
import { handlers } from "./handlers";
import "./scenarios";
import "./streamSequences";

export async function initMocks() {
  if (import.meta.env.DEV) {
    await startMockWorker({
      handlers,
      initialScenario: "success",
    });
  }
}
```

## Framework-Agnostic Design

The core functionality is completely framework-agnostic:

- **Store** - Vanilla JavaScript event emitter, no React dependencies
- **Builders** - Work with any framework
- **Types** - Pure TypeScript, no framework assumptions

For React support, use the separate [@arsams/mockkit-react](../mokkit-react/README.md) package. The core package is framework-agnostic and can be used in Vue, Svelte, Angular, or plain JavaScript.

## License

MIT

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.
