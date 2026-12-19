import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { ACTIONS } from '../src/actions.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { clearStationCache, refreshStation } from '../src/devices/station.js';
import { normalizeConfig } from '../src/config.js';
import { mockGasBuddy, stationNode } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ station_ids: '111, 222' });
const nodes = () => ({
  111: stationNode(),
  222: stationNode({
    id: '222',
    name: 'Costco',
    prices: [{ fuelProduct: 'regular_gas', credit: { price: 2.999 } }],
  }),
});
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

beforeEach(() => clearStationCache());

function assertDeclaredOutputs(actionKey, outputs) {
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === actionKey).outputs);
  assert.deepEqual(Object.keys(outputs).sort(), [...declared].sort());
}

test('the price_changed event data only carries keys the trigger declares', async (t) => {
  const served = nodes();
  mockGasBuddy(t, served);
  const gladys = createFakeGladys();
  await refreshStation(gladys, '111');
  served[111] = stationNode({ prices: [{ fuelProduct: 'diesel', credit: { price: 3.5 } }] });
  await refreshStation(gladys, '111', { notify: true });

  const [{ data }] = gladys.fake.sceneEvents;
  const trigger = manifest.scene_triggers.find((tr) => tr.key === 'price_changed');
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [key, value] of Object.entries(data)) {
    assert.ok(declared.includes(key), `data.${key} is not declared, the core would drop it`);
    assert.notEqual(typeof value, 'object');
  }
  const options = trigger.fields.find((f) => f.key === 'fuel_type').options;
  assert.ok(options.some((o) => o.value === data.fuel_type));
});

test('cheapest_station returns the declared outputs for the cheapest station', async (t) => {
  mockGasBuddy(t, nodes());
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.cheapest_station(gladys, {
    fields: { fuel_type: 'regular' },
    config,
  });
  assert.deepEqual(outputs, { found: true, station: 'Costco', price: 2.999 });
  assertDeclaredOutputs('cheapest_station', outputs);
});

test('cheapest_station reports found=false when no station sells the fuel', async (t) => {
  mockGasBuddy(t, nodes());
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.cheapest_station(gladys, {
    fields: { fuel_type: 'midgrade' },
    config,
  });
  assert.equal(outputs.found, false);
  assertDeclaredOutputs('cheapest_station', outputs);
});

test('refresh_prices reads the stations and never fires a scene event', async (t) => {
  mockGasBuddy(t, nodes());
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_prices(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { stations_updated: 2 });
  assertDeclaredOutputs('refresh_prices', outputs);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('every select default of a scene action is one of its options', () => {
  for (const action of manifest.scene_actions) {
    for (const field of (action.fields ?? []).filter((f) => f.type === 'select')) {
      assert.ok(field.options.some((o) => o.value === field.default));
    }
  }
});

test('the find_stations action lists the ids found, in every language', async (t) => {
  mockGasBuddy(t, nodes());
  const message = await ACTIONS.find_stations(createFakeGladys(), {
    fields: { search: '78701' },
    config,
  });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /111/);
  }
});

test('refresh_now explains what to do when no station is configured', async () => {
  const message = await ACTIONS.refresh_now(createFakeGladys(), {
    fields: {},
    config: normalizeConfig(),
  });
  assert.ok(message.en && message.fr && message.de && message.es);
});

test('refresh_now reports how many stations were updated', async (t) => {
  mockGasBuddy(t, nodes());
  const message = await ACTIONS.refresh_now(createFakeGladys(), { fields: {}, config });
  assert.match(message.en, /2\/2/);
});
