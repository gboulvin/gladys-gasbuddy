// -----------------------------------------------------------------------------
// Device registry: the devices are the GasBuddy stations the user listed in
// the configuration (`station_ids`), one device each.
// -----------------------------------------------------------------------------

import { createLogger, DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import {
  buildDevice,
  getCachedStation,
  refreshStation,
  stationBlueprint,
  stationExternalId,
} from './station.js';

const logger = createLogger({ name: 'devices' });

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = stationBlueprint.sceneTriggers;

/**
 * Discovery payload: one device per configured station. The station name is
 * read from GasBuddy when possible, so the device gets a readable name; a
 * station that cannot be read still shows up under its id.
 */
export async function buildDiscoveredDevices(gladys, config) {
  const devices = [];
  for (const stationId of config.stations) {
    if (!getCachedStation(stationId)) {
      try {
        await refreshStation(gladys, stationId);
      } catch (err) {
        logger.warn(`Station ${stationId} could not be read for discovery`, err);
      }
    }
    devices.push(buildDevice(gladys, stationId));
  }
  return devices;
}

/** Station id owning a Gladys device, from its external_id (or undefined). */
export function findStationId(gladys, device, config) {
  return config.stations.find((id) => stationExternalId(gladys, id) === device.external_id);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 3600 s interval does not slip to 3660 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: read the polled station at the interval the
 * user chose (`poll_frequency`, seconds), skipping the minute polls in
 * between. Resolves `true` when read, `false` when skipped; a read that throws
 * is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const stationId = findStationId(gladys, device, config);
    if (!stationId) {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(stationId);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await refreshStation(gladys, stationId, { notify: true });
    lastReads.set(stationId, now);
    return true;
  };
}

/**
 * Read every configured station (no scene event, see refreshStation).
 * Resolves the number of stations read; one failing station does not stop
 * the others.
 */
export async function refreshAllStations(gladys, config) {
  let updated = 0;
  for (const stationId of config.stations) {
    try {
      await refreshStation(gladys, stationId);
      updated += 1;
    } catch (err) {
      logger.warn(`Station ${stationId} could not be read`, err);
    }
  }
  return updated;
}
