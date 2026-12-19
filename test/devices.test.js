import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { fetchStation, parsePrice, searchStations } from '../src/gasbuddy.js';
import {
  buildDiscoveredDevices,
  createPoller,
  findStationId,
  refreshAllStations,
} from '../src/devices/index.js';
import { clearStationCache, stationExternalId } from '../src/devices/station.js';
import { normalizeConfig } from '../src/config.js';
import { mockGasBuddy, stationNode } from './helpers.js';

const config = normalizeConfig({ station_ids: '111, 222' });

beforeEach(() => clearStationCache());

test('parsePrice reads dollars, converts cents and rejects empty prices', () => {
  assert.equal(parsePrice(3.199, 'dollars_per_gallon'), 3.199);
  assert.equal(parsePrice(159.9, 'cents_per_liter'), 1.599);
  assert.equal(parsePrice(0), null);
  assert.equal(parsePrice(null), null);
});

test('fetchStation prefers the credit price, falls back to cash, skips missing fuels', async (t) => {
  mockGasBuddy(t, { 111: stationNode() });
  const station = await fetchStation('111');
  assert.equal(station.name, 'Shell');
  assert.deepEqual(station.prices, { regular: 3.199, premium: 4.1, diesel: 3.899 });
});

test('fetchStation fails on an unknown station and on an HTTP error', async (t) => {
  mockGasBuddy(t, {});
  await assert.rejects(fetchStation('999'), /not found/);
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 503 }));
  await assert.rejects(fetchStation('111'), /HTTP 503/);
});

test('searchStations returns ids, names and addresses', async (t) => {
  mockGasBuddy(t, { 111: stationNode() });
  assert.deepEqual(await searchStations('78701'), [
    { id: '111', name: 'Shell', address: '1 Main St, Austin, TX' },
  ]);
});

test('Gladys accepts the discovery payload, one device per station', async (t) => {
  mockGasBuddy(t, { 111: stationNode(), 222: stationNode({ id: '222', name: 'Costco' }) });
  const gladys = createFakeGladys();
  const devices = await buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 2);
  assert.match(devices[0].name, /Shell/);
  assert.equal(devices[0].external_id, stationExternalId(gladys, '111'));
});

test('a station that cannot be read is still discovered under its id', async (t) => {
  mockGasBuddy(t, {});
  const gladys = createFakeGladys();
  const [device] = await buildDiscoveredDevices(gladys, normalizeConfig({ station_ids: '333' }));
  assert.match(device.name, /333/);
});

test('every feature carries the columns Gladys needs to create it', async (t) => {
  mockGasBuddy(t, { 111: stationNode() });
  const gladys = createFakeGladys();
  const [device] = await buildDiscoveredDevices(gladys, normalizeConfig({ station_ids: '111' }));
  for (const feature of device.features) {
    assert.ok(feature.name, 'name');
    assert.equal(typeof feature.min, 'number');
    assert.equal(typeof feature.max, 'number');
    assert.ok(feature.min <= feature.max);
    assert.equal(feature.read_only, true);
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the poll publishes the prices, and fires price_changed only on a change', async (t) => {
  const nodes = { 111: stationNode() };
  mockGasBuddy(t, nodes);
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const cfg = normalizeConfig({ station_ids: '111' });
  const device = { external_id: stationExternalId(gladys, '111') };

  assert.equal(await pollDevice(gladys, device, cfg), true);
  assert.equal(gladys.fake.states.length, 3, 'regular, premium, diesel');
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read is a baseline');

  nodes[111] = stationNode({
    prices: [{ fuelProduct: 'regular_gas', credit: { price: 3.099 } }],
  });
  t.mock.timers.tick(3_600_000);
  assert.equal(await pollDevice(gladys, device, cfg), true);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, 'price_changed');
  assert.deepEqual(event.data, {
    device: device.external_id,
    fuel_type: 'regular',
    station: 'Shell',
    price: 3.099,
    previous_price: 3.199,
  });
});

test('the poller skips polls between two intervals and ignores unknown devices', async (t) => {
  mockGasBuddy(t, { 111: stationNode() });
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const cfg = normalizeConfig({ station_ids: '111' });
  const device = { external_id: stationExternalId(gladys, '111') };

  assert.equal(await pollDevice(gladys, device, cfg), true);
  t.mock.timers.tick(60_000);
  assert.equal(await pollDevice(gladys, device, cfg), false, 'not due');
  t.mock.timers.tick(3_600_000);
  assert.equal(await pollDevice(gladys, device, cfg), true, 'due again');
  assert.equal(await pollDevice(gladys, { external_id: 'other' }, cfg), false);
  assert.equal(findStationId(gladys, { external_id: 'other' }, cfg), undefined);
});

test('a failing read throws, so the next poll retries it', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('network down');
  });
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const cfg = normalizeConfig({ station_ids: '111' });
  const device = { external_id: stationExternalId(gladys, '111') };
  await assert.rejects(pollDevice(gladys, device, cfg), /network down/);
});

test('refreshAllStations counts the stations read and tolerates a failing one', async (t) => {
  mockGasBuddy(t, { 111: stationNode() });
  const gladys = createFakeGladys();
  assert.equal(await refreshAllStations(gladys, config), 1, '222 is unknown');
  assert.equal(gladys.fake.sceneEvents.length, 0);
});
