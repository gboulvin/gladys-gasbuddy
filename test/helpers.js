// Shared test fixtures: a station in the shape the GasBuddy GraphQL API returns.
export const stationNode = (overrides = {}) => ({
  id: '111',
  name: 'Shell',
  priceUnit: 'dollars_per_gallon',
  currency: 'USD',
  address: { line1: '1 Main St', locality: 'Austin', region: 'TX' },
  prices: [
    { fuelProduct: 'regular_gas', credit: { price: 3.199 }, cash: { price: 3.099 } },
    { fuelProduct: 'premium_gas', credit: { price: 0 }, cash: { price: 4.1 } },
    { fuelProduct: 'diesel', credit: { price: 3.899 }, cash: null },
  ],
  ...overrides,
});

/** Mock `fetch`: the station nodes, by id, are served for a station query. */
export function mockGasBuddy(t, nodes) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const { variables } = JSON.parse(init.body);
    calls.push(variables);
    const node = nodes[variables.id];
    const data = variables.search
      ? { locationBySearchTerm: { stations: { results: Object.values(nodes) } } }
      : { station: node };
    return new Response(JSON.stringify({ data }), { status: 200 });
  });
  return calls;
}
