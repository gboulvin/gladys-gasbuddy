# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-19

### Added

- First version of the GasBuddy integration: one device per station, with the regular, midgrade, premium and diesel prices (cloud, United States and Canada).
- `price_changed` scene trigger, `refresh_prices` and `cheapest_station` scene actions, `fuel_prices` dashboard widget.
- `find_stations` and `refresh_now` buttons in the Configuration screen.
- Descriptions and texts in English, French, German and Spanish.

### Removed

- The template demo devices (weather station, plug, light, switch, motion sensor, camera) and the Open-Meteo example.

[Unreleased]: https://github.com/gboulvin/gladys-gasbuddy/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-gasbuddy/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-gasbuddy/releases/tag/v1.1.0
