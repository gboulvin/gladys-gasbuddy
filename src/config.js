// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the
// received object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the manifest `default` values.
export const DEFAULT_CONFIG = {
  // Comma- or space-separated GasBuddy station ids.
  station_ids: '',
  // Seconds between two reads of a station. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 3600,
};

export const MAX_STATIONS = 10;
const MIN_POLL_FREQUENCY = 900;

/** Parse the free-text list of station ids: digits only, unique, capped. */
export function parseStationIds(raw) {
  const ids = String(raw ?? '')
    .split(/[\s,;]+/)
    .filter((id) => /^\d+$/.test(id));
  return [...new Set(ids)].slice(0, MAX_STATIONS);
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    stations: parseStationIds(raw.station_ids),
    // Be polite with a public website: never faster than every 15 minutes.
    poll_frequency: Number.isFinite(frequency)
      ? Math.max(MIN_POLL_FREQUENCY, frequency)
      : DEFAULT_CONFIG.poll_frequency,
  };
}
