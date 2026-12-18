// -----------------------------------------------------------------------------
// Manifest actions: the buttons of the Configuration screen. Each one is keyed
// by the `key` declared in the manifest `actions` field. The resolved message
// (a multi-language object) is displayed under the button; a throw is too.
// -----------------------------------------------------------------------------

import { searchStations } from './gasbuddy.js';
import { refreshAllStations } from './devices/index.js';

export const ACTIONS = {
  async find_stations(gladys, { fields }) {
    const term = String(fields.search ?? '').trim();
    const stations = await searchStations(term);
    if (stations.length === 0) {
      return {
        en: `No station found for "${term}".`,
        fr: `Aucune station trouvée pour « ${term} ».`,
        de: `Keine Tankstelle für „${term}“ gefunden.`,
        es: `No se encontró ninguna gasolinera para «${term}».`,
      };
    }
    const list = stations.map((s) => `${s.name} ${s.address} → ${s.id}`).join(' | ');
    return {
      en: `Station ids: ${list}`,
      fr: `Identifiants des stations : ${list}`,
      de: `Tankstellen-IDs: ${list}`,
      es: `Identificadores de gasolineras: ${list}`,
    };
  },

  async refresh_now(gladys, { config }) {
    if (config.stations.length === 0) {
      return {
        en: 'Add at least one station id in the configuration first.',
        fr: "Ajoutez d'abord au moins un identifiant de station dans la configuration.",
        de: 'Fügen Sie zuerst mindestens eine Tankstellen-ID in der Konfiguration hinzu.',
        es: 'Añada primero al menos un identificador de gasolinera en la configuración.',
      };
    }
    const updated = await refreshAllStations(gladys, config);
    const total = config.stations.length;
    return {
      en: `${updated}/${total} station(s) updated.`,
      fr: `${updated}/${total} station(s) mise(s) à jour.`,
      de: `${updated}/${total} Tankstelle(n) aktualisiert.`,
      es: `${updated}/${total} gasolinera(s) actualizada(s).`,
    };
  },
};
