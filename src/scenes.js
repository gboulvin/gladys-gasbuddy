// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` field and keyed by the
// same `key`; index.js registers each with `gladys.onSceneAction`.
//
// Rules: `fields` arrive resolved; resolve an object of the declared scalar
// `outputs`; throwing fails this action only; never fire a scene event as a
// consequence of a received action (hence `notify: false` below).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshAllStations } from './devices/index.js';
import { FUELS, getCachedStation, refreshStation } from './devices/station.js';

const logger = createLogger({ name: 'scenes' });

/**
 * Cheapest configured station for a fuel, from the last read (stations never
 * read yet are read first).
 * @returns {Promise<{ station: string, price: number } | null>}
 */
export async function findCheapest(gladys, config, fuel) {
  let best = null;
  for (const stationId of config.stations) {
    let station = getCachedStation(stationId);
    if (!station) {
      try {
        station = await refreshStation(gladys, stationId);
      } catch (err) {
        logger.warn(`Station ${stationId} could not be read`, err);
        continue;
      }
    }
    const price = station.prices[fuel];
    if (price !== undefined && (best === null || price < best.price)) {
      best = { station: station.name, price };
    }
  }
  return best;
}

export const SCENE_ACTIONS = {
  async refresh_prices(gladys, { config }) {
    logger.info('Scene action refresh_prices');
    return { stations_updated: await refreshAllStations(gladys, config) };
  },

  async cheapest_station(gladys, { fields, config }) {
    logger.info(`Scene action cheapest_station <- ${fields.fuel_type}`);
    const fuel = Object.keys(FUELS).includes(fields.fuel_type) ? fields.fuel_type : 'regular';
    const best = await findCheapest(gladys, config, fuel);
    // A scene action is never a condition: report `found` and let the scene
    // author gate on it.
    return best
      ? { found: true, station: best.station, price: best.price }
      : { found: false, station: '', price: 0 };
  },
};
