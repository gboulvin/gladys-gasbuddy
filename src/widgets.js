// -----------------------------------------------------------------------------
// Dashboard widget: the fuel prices of the configured stations, cheapest first.
// The content is declarative (no HTML): the core renders it with its theme.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { refreshAllStations } from './devices/index.js';
import { FUELS, getCachedStation, refreshStation } from './devices/station.js';

const logger = createLogger({ name: 'widgets' });

export const FUEL_PRICES_WIDGET = 'fuel_prices';
const ACTIONS = { REFRESH: 'refresh' };

const truncate = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

export const WIDGETS = {
  [FUEL_PRICES_WIDGET]: {
    async get(gladys, { settings = {}, config }) {
      logger.debug(`onWidgetGet <- ${FUEL_PRICES_WIDGET}`);
      const fuel = Object.keys(FUELS).includes(settings.fuel_type) ? settings.fuel_type : 'regular';

      // Read the stations the first time, then serve the last read.
      const rows = [];
      for (const stationId of config.stations) {
        let station = getCachedStation(stationId);
        if (!station) {
          try {
            station = await refreshStation(gladys, stationId);
          } catch (err) {
            logger.warn(`Station ${stationId} could not be read`, err);
          }
        }
        if (station) {
          rows.push({ name: station.name, price: station.prices[fuel] });
        }
      }
      rows.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
      const items = rows.slice(0, 8).map((row, index) => ({
        label: truncate(row.name, 40),
        icon: 'droplet',
        value:
          row.price === undefined ? { en: 'n/a', fr: 'n/d', de: 'k. A.', es: 'n/d' } : row.price,
        color:
          row.price === undefined
            ? WIDGET_COLORS.NEUTRAL
            : index === 0
              ? WIDGET_COLORS.SUCCESS
              : WIDGET_COLORS.INFO,
      }));

      const components = [];
      if (items.length > 0) {
        components.push({ type: 'status', items });
      } else {
        components.push({
          type: 'text',
          text: {
            en: 'No station configured yet.',
            fr: "Aucune station configurée pour l'instant.",
            de: 'Noch keine Tankstelle konfiguriert.',
            es: 'Aún no hay gasolineras configuradas.',
          },
        });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH, params: {} },
      });
      // Prices move a few times a day at most.
      return { ttl_seconds: 900, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${FUEL_PRICES_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const updated = await refreshAllStations(gladys, config);
        return {
          en: `${updated} station(s) updated.`,
          fr: `${updated} station(s) mise(s) à jour.`,
          de: `${updated} Tankstelle(n) aktualisiert.`,
          es: `${updated} gasolinera(s) actualizada(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
