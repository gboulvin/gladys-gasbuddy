// -----------------------------------------------------------------------------
// Device type: FUEL STATION. One Gladys device per GasBuddy station the user
// configured; one read-only price feature per fuel. The platform id GasBuddy
// gives the station is the external id seed: it never changes, unlike the
// station name or the address.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchStation } from '../gasbuddy.js';

export const DEVICE_TYPE = 'station';
export const PRICE_CHANGED_TRIGGER = 'price_changed';

const logger = createLogger({ name: DEVICE_TYPE });

// Fuel key (also the feature key, never rename) -> English feature name.
export const FUELS = {
  regular: 'Regular price',
  midgrade: 'Midgrade price',
  premium: 'Premium price',
  diesel: 'Diesel price',
};

// Last known data per station id, kept in memory: the widget and the scene
// actions read it, and the price comparison needs the previous value.
const cache = new Map();

export function getCachedStation(stationId) {
  return cache.get(String(stationId));
}

export function clearStationCache() {
  cache.clear();
}

export function stationExternalId(gladys, stationId) {
  return gladys.externalIds(DEVICE_TYPE, String(stationId)).device;
}

/** Discovery payload of one station. */
export function buildDevice(gladys, stationId) {
  const ids = gladys.externalIds(DEVICE_TYPE, String(stationId));
  const station = getCachedStation(stationId);
  return {
    name: station ? `${station.name} (GasBuddy)` : `GasBuddy station ${stationId}`,
    external_id: ids.device,
    // Gladys polls once a minute at most; the user's own interval is applied
    // by the poll dispatcher (createPoller in ./index.js).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: Object.entries(FUELS).map(([fuel, name]) => ({
      name,
      external_id: ids.feature(fuel),
      category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
      type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
      unit: DEVICE_FEATURE_UNITS.DOLLAR,
      min: 0,
      max: 20,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    })),
  };
}

/**
 * Read a station, publish its prices and remember them.
 *
 * `notify: true` (the poll) also fires `price_changed` for every price that
 * differs from the previous read. The scene action and the widget button pass
 * `notify: false`: an event fired because of a received action could loop
 * through a scene bound to that very event.
 */
export async function refreshStation(gladys, stationId, { notify = false } = {}) {
  const station = await fetchStation(stationId);
  const previous = getCachedStation(stationId);
  cache.set(String(stationId), { ...station, fetchedAt: new Date().toISOString() });

  const ids = gladys.externalIds(DEVICE_TYPE, String(stationId));
  const states = Object.entries(station.prices).map(([fuel, price]) => ({
    device_feature_external_id: ids.feature(fuel),
    state: price,
  }));
  if (states.length > 0) {
    try {
      await gladys.publishStates(states);
    } catch (err) {
      // The device may not be created in Gladys yet: the prices stay cached.
      logger.warn(`Could not publish the states of station ${stationId}`, err);
    }
  }

  // The first read of a station is a baseline, not a change.
  if (notify && previous) {
    for (const [fuel, price] of Object.entries(station.prices)) {
      const before = previous.prices[fuel];
      if (before !== undefined && before !== price) {
        await gladys.publishSceneEvent(PRICE_CHANGED_TRIGGER, {
          device: ids.device,
          fuel_type: fuel,
          station: station.name,
          price,
          previous_price: before,
        });
      }
    }
  }
  return station;
}

export const stationBlueprint = {
  key: DEVICE_TYPE,
  sceneTriggers: [PRICE_CHANGED_TRIGGER],
};
