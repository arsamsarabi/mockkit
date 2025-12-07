# Contributing to @arsams/mockkit-react

Thank you for your interest in contributing to @arsams/mockkit-react! This document provides guidelines and instructions for contributing.

## Prerequisites

This package depends on `@arsams/mockkit`. Make sure you understand the core package structure before contributing React-specific features.

## Development Setup

1. Clone the repository
2. Install dependencies for both packages:

   ```bash
   cd ../mockkit && pnpm install
   cd ../mokkit-react && pnpm install
   ```

3. Build both packages:

   ```bash
   cd ../mockkit && pnpm run build
   cd ../mokkit-react && pnpm run build
   ```

4. Run in development mode:

   ```bash
   cd ../mockkit && pnpm run dev
   cd ../mokkit-react && pnpm run dev
   ```

## Code Style

- Use TypeScript with strict type checking
- Follow the existing code style and patterns
- Write explicit types for function parameters and returns
- Avoid `any` types - use `unknown` or specific types instead
- Use React best practices (hooks, functional components)
- Import core functionality from `@arsams/mockkit` - do not duplicate it

## Making Changes

1. Create a new branch for your changes
2. Make your changes following the code style guidelines
3. Ensure the build passes for both packages: `pnpm run build`
4. Test your changes in a React environment
5. Submit a pull request with a clear description

## Project Structure

- `src/hooks.ts` - React hooks for consuming the store
- `src/useStreamEventInjection.ts` - Hook for injecting stream events
- `src/MSWControlPanel/` - React control panel component
- `src/internal.ts` - Internal barrel exports (re-exports from core)

**Important:** The React package imports everything it needs from `@arsams/mockkit`. Do not duplicate core functionality in this package.

## Testing

- Write tests for new React functionality
- Ensure existing tests pass
- Test React components and hooks in a React environment
- Verify integration with the core package

## Submitting Pull Requests

- Provide a clear description of your changes
- Reference any related issues
- Ensure all checks pass for both packages
- Keep commits focused and atomic
- If your change requires changes to the core package, coordinate with core package maintainers

## Package Dependencies

- This package depends on `@arsams/mockkit` (peer dependency)
- React and React-DOM are required peer dependencies
- When adding new React features, ensure the core functionality they depend on is available in `@arsams/mockkit`
- If you need new core functionality, contribute it to `@arsams/mockkit` first

## Related Packages

- **[@arsams/mockkit](../mockkit/README.md)** - Core framework-agnostic package (required dependency)

Thank you for contributing!

