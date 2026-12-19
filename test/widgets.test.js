import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { FUEL_PRICES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { clearStationCache } from '../src/devices/station.js';
import { normalizeConfig } from '../src/config.js';
import { mockGasBuddy, stationNode } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ station_ids: '111, 222' });
const widget = WIDGETS[FUEL_PRICES_WIDGET];
const nodes = () => ({
  111: stationNode(),
  222: stationNode({
    id: '222',
    name: 'Costco',
    prices: [{ fuelProduct: 'regular_gas', credit: { price: 2.999 } }],
  }),
});
const getContent = (settings = {}, cfg = config) =>
  widget.get(gladys, { settings, language: 'en', units: 'metric', config: cfg });

beforeEach(() => clearStationCache());

test('the content is rendered exactly as sent, cheapest station first', async (t) => {
  mockGasBuddy(t, nodes());
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.deepEqual(
    status.items.map((i) => [i.label, i.value]),
    [
      ['Costco', 2.999],
      ['Shell', 3.199],
    ],
  );
  assert.equal(status.items[0].color, 'success');
});

test('a fuel a station does not sell reads as not available, last', async (t) => {
  mockGasBuddy(t, nodes());
  const content = await getContent({ fuel_type: 'diesel' });
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].label, 'Shell');
  assert.equal(status.items[1].value.en, 'n/a');
});

test('the widget says so when no station is configured', async () => {
  const content = await getContent({}, normalizeConfig());
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('the refresh button is handled and answers a short toast', async (t) => {
  mockGasBuddy(t, nodes());
  const content = await getContent();
  const { action } = content.components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, {
    actionKey: action.key,
    params: action.params,
    settings: {},
    config,
  });
  assert.match(message.en, /2 station/);
  assert.ok(message.en.length <= 200);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
