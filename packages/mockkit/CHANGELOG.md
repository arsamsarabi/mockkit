# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Split React integrations into separate `@arsams/mockkit-react` package
- Removed React dependencies from core package
- Updated package description to clarify framework-agnostic nature

### Removed
- React hooks and components (moved to `@arsams/mockkit-react`)
- React peer dependencies
- `@nanostores/react` dependency

## [0.0.1] - Initial Release

- Initial public release
- Framework-agnostic core functionality
- Browser and Node.js MSW setup utilities
- Scenario and stream event sequence management
- MSW handler builder utilities

