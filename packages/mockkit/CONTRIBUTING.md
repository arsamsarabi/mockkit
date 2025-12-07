# Contributing to @arsams/mockkit

Thank you for your interest in contributing to @arsams/mockkit! This document provides guidelines and instructions for contributing.

## Development Setup

1. Clone the repository
2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Build the package:

   ```bash
   pnpm run build
   ```

4. Run in development mode:

   ```bash
   pnpm run dev
   ```

## Code Style

- Use TypeScript with strict type checking
- Follow the existing code style and patterns
- Write explicit types for function parameters and returns
- Avoid `any` types - use `unknown` or specific types instead
- Keep the package framework-agnostic (no React or other framework dependencies)

## Making Changes

1. Create a new branch for your changes
2. Make your changes following the code style guidelines
3. Ensure the build passes: `pnpm run build`
4. Test your changes in both browser and Node.js environments
5. Submit a pull request with a clear description

## Project Structure

- `src/browser.ts` - Browser-specific MSW worker setup
- `src/node.ts` - Node-specific MSW server setup
- `src/builders/` - Handler builder utilities
- `src/stores/` - Framework-agnostic state management (nanostores)
- `src/types.ts` - TypeScript type definitions
- `src/utils/` - Shared utilities

## Testing

- Write tests for new functionality
- Ensure existing tests pass
- Test in both browser and Node.js environments
- The package must remain framework-agnostic

## Submitting Pull Requests

- Provide a clear description of your changes
- Reference any related issues
- Ensure all checks pass
- Keep commits focused and atomic
- If your change affects the React package, coordinate with that package's maintainers

## Package Dependencies

- This package should remain framework-agnostic (no React or other framework dependencies)
- When adding new functionality, ensure it's exported from `src/index.ts` so other packages (like `@arsams/mockkit-react`) can use it
- Dependencies should be minimal - only include what's necessary for core functionality

## Related Packages

- **[@arsams/mockkit-react](../mokkit-react/README.md)** - React-specific package that depends on this package

Thank you for contributing!
