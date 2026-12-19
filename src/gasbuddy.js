// -----------------------------------------------------------------------------
// GasBuddy client: the public GraphQL endpoint the gasbuddy.com website itself
// uses (no account, no API key). It is not a documented API, so every read is
// defensive: a missing field is "unknown", never a crash.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'gasbuddy' });

const ENDPOINT = 'https://www.gasbuddy.com/graphql';

// Fuel keys are stored by users (feature keys, scene fields): never rename.
export const FUEL_TYPES = {
  regular: 'regular_gas',
  midgrade: 'midgrade_gas',
  premium: 'premium_gas',
  diesel: 'diesel',
};

const STATION_QUERY = `query GetStation($id: ID!) {
  station(id: $id) {
    id
    name
    priceUnit
    currency
    address { line1 locality region postalCode country }
    prices {
      fuelProduct
      cash { price postedTime }
      credit { price postedTime }
    }
  }
}`;

const SEARCH_QUERY = `query LocationBySearchTerm($search: String) {
  locationBySearchTerm(search: $search) {
    stations(limit: 5) {
      results { id name address { line1 locality region } }
    }
  }
}`;

async function graphql(query, variables) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: 'https://www.gasbuddy.com',
      Referer: 'https://www.gasbuddy.com/',
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) Gladys-GasBuddy',
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`GasBuddy HTTP ${response.status}`);
  }
  const body = await response.json();
  if (body.errors?.length) {
    throw new Error(`GasBuddy: ${body.errors[0].message ?? 'GraphQL error'}`);
  }
  return body.data ?? {};
}

function formatAddress(address = {}) {
  return [address.line1, address.locality, address.region].filter(Boolean).join(', ');
}

/**
 * Normalize a price to a number of dollars (USD or CAD) per gallon (US) or per
 * litre (Canada): Canadian stations report cents. 0 or junk is "no price".
 * @returns {number|null}
 */
export function parsePrice(raw, priceUnit = '') {
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }
  const dollars = String(priceUnit).toLowerCase().includes('cent') ? value / 100 : value;
  return Math.round(dollars * 1000) / 1000;
}

/**
 * Turn the `station` node of the API into the integration's own shape.
 * Credit price wins over cash (it is the one the pump shows first).
 */
export function parseStation(node) {
  if (!node?.id) {
    throw new Error('GasBuddy: station not found');
  }
  const prices = {};
  for (const [key, product] of Object.entries(FUEL_TYPES)) {
    const entry = (node.prices ?? []).find((p) => p?.fuelProduct === product);
    const price =
      parsePrice(entry?.credit?.price, node.priceUnit) ??
      parsePrice(entry?.cash?.price, node.priceUnit);
    if (price !== null) {
      prices[key] = price;
    }
  }
  return {
    id: String(node.id),
    name: node.name || `Station ${node.id}`,
    address: formatAddress(node.address),
    currency: node.currency || 'USD',
    prices,
  };
}

/** Read one station and its current prices. */
export async function fetchStation(stationId) {
  logger.debug(`Reading station ${stationId}`);
  const data = await graphql(STATION_QUERY, { id: String(stationId) });
  return parseStation(data.station);
}

/** Search stations near a ZIP / postal code or a city: [{ id, name, address }]. */
export async function searchStations(term) {
  const data = await graphql(SEARCH_QUERY, { search: term });
  const results = data.locationBySearchTerm?.stations?.results ?? [];
  return results
    .filter((s) => s?.id)
    .map((s) => ({ id: String(s.id), name: s.name ?? '', address: formatAddress(s.address) }));
}
