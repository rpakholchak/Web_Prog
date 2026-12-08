import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../src/app.js';

test('REST API лабораторної №11', { timeout: 20000 }, async t => {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve())));
  const base = 'http://127.0.0.1:' + server.address().port;
  const send = async (method, path, body) => {
    const response = await fetch(base + path, {
      method, headers: { 'Content-Type': 'application/json' },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null, text };
  };
  const valid = { name: 'Сенсор Парк', district: 'Галицький', noiseLevel: 54, status: 'active' };
  let createdId;

  await t.test('GET список — 200, п’ять датчиків', async () => {
    const r = await send('GET', '/api/sensors'); assert.equal(r.status, 200); assert.equal(r.body.length, 5);
  });
  await t.test('GET ID 1 — 200', async () => {
    const r = await send('GET', '/api/sensors/1'); assert.equal(r.status, 200); assert.equal(r.body.id, 1);
  });
  await t.test('POST — 201, сервер генерує ID і прибирає крайні пробіли', async () => {
    const r = await send('POST', '/api/sensors', { ...valid, name: '  Сенсор Парк  ', id: 1000 });
    assert.equal(r.status, 201); assert.equal(r.body.id, 6); assert.equal(r.body.name, valid.name); createdId = r.body.id;
  });
  await t.test('GET нового ID — дані збігаються', async () => {
    const r = await send('GET', '/api/sensors/' + createdId);
    assert.equal(r.status, 200); assert.deepEqual(r.body, { id: createdId, ...valid });
  });
  await t.test('PUT — усі поля замінено, ID незмінний', async () => {
    const body = { name: 'Сенсор Парк Оновлений', district: 'Личаківський', noiseLevel: 63, status: 'inactive' };
    const r = await send('PUT', '/api/sensors/' + createdId, { ...body, id: 999 });
    assert.equal(r.status, 200); assert.deepEqual(r.body, { id: createdId, ...body });
  });
  await t.test('DELETE — 204 без тіла', async () => {
    const r = await send('DELETE', '/api/sensors/' + createdId); assert.equal(r.status, 204); assert.equal(r.text, '');
  });
  await t.test('GET видаленого ID — 404', async () => {
    const r = await send('GET', '/api/sensors/' + createdId); assert.equal(r.status, 404); assert.equal(r.body.message, 'Sensor not found');
  });
  await t.test('POST порожня назва — 400', async () => {
    assert.equal((await send('POST', '/api/sensors', { ...valid, name: '  ' })).status, 400);
  });
  await t.test('POST noiseLevel рядком — 400', async () => {
    assert.equal((await send('POST', '/api/sensors', { ...valid, noiseLevel: '70' })).status, 400);
  });
  await t.test('PUT невідомий статус — 400 без зміни запису', async () => {
    const before = await send('GET', '/api/sensors/1');
    assert.equal((await send('PUT', '/api/sensors/1', { ...valid, status: 'unknown' })).status, 400);
    assert.deepEqual((await send('GET', '/api/sensors/1')).body, before.body);
  });
  await t.test('Некоректні ID — 400 у GET, PUT, DELETE', async () => {
    for (const id of ['abc', '0', '-1', '1.5', '1e0', '9007199254740993']) {
      for (const method of ['GET', 'PUT', 'DELETE']) {
        assert.equal((await send(method, '/api/sensors/' + id, method === 'PUT' ? valid : undefined)).status, 400);
      }
    }
  });
  await t.test('Відсутній ID — 404 у GET, PUT, DELETE', async () => {
    for (const method of ['GET', 'PUT', 'DELETE']) {
      assert.equal((await send(method, '/api/sensors/999', method === 'PUT' ? valid : undefined)).status, 404);
    }
  });
  await t.test('PUT без одного поля — 400 (повна заміна)', async () => {
    const { status, ...partial } = valid;
    assert.equal((await send('PUT', '/api/sensors/1', partial)).status, 400);
  });
  await t.test('Некоректні поля й тіло — 400', async () => {
    for (const body of [null, [], {}, { ...valid, district: '' }, { ...valid, noiseLevel: -1 }, { ...valid, noiseLevel: 150 }]) {
      assert.equal((await send('POST', '/api/sensors', body)).status, 400);
    }
  });
  await t.test('Неправильний JSON — 400 Invalid JSON', async () => {
    const r = await fetch(base + '/api/sensors', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken' });
    assert.equal(r.status, 400); assert.deepEqual(await r.json(), { message: 'Invalid JSON' });
  });
  await t.test('Фільтр status=active — 4 датчики', async () => {
    const r = await send('GET', '/api/sensors?status=active'); assert.equal(r.status, 200);
    assert.deepEqual(r.body.map(s => s.id), [1, 2, 4, 5]);
  });
  await t.test('Фільтр району — 2 датчики', async () => {
    const r = await send('GET', '/api/sensors?district=' + encodeURIComponent('сихівський')); assert.equal(r.status, 200);
    assert.deepEqual(r.body.map(s => s.id), [2, 5]);
  });
  await t.test('Обидва фільтри — один датчик', async () => {
    const r = await send('GET', '/api/sensors?status=inactive&district=' + encodeURIComponent('Залізничний'));
    assert.equal(r.status, 200); assert.deepEqual(r.body.map(s => s.id), [3]);
  });
  await t.test('Фільтр без збігів — 200 і []', async () => {
    const r = await send('GET', '/api/sensors?status=inactive&district=' + encodeURIComponent('Галицький'));
    assert.equal(r.status, 200); assert.deepEqual(r.body, []);
  });
  await t.test('Неправильні та повторені фільтри — 400', async () => {
    for (const query of ['status=broken', 'status=active&status=inactive', 'district=', 'district=x&district=y']) {
      assert.equal((await send('GET', '/api/sensors?' + query)).status, 400);
    }
  });
  await t.test('Статистика — 5 / 4 / 1 / 66.4', async () => {
    const r = await send('GET', '/api/sensors/stats'); assert.equal(r.status, 200);
    assert.deepEqual(r.body, { total: 5, active: 4, inactive: 1, averageNoiseLevel: 66.4 });
  });
  await t.test('Невідомий маршрут — 404', async () => {
    const r = await send('GET', '/not-found'); assert.equal(r.status, 404); assert.equal(r.body.message, 'Route not found');
  });
  await t.test('Виданий ID не повторюється після видалення', async () => {
    const r = await send('POST', '/api/sensors', valid); assert.equal(r.status, 201); assert.ok(r.body.id > createdId);
    await send('DELETE', '/api/sensors/' + r.body.id);
  });
  await t.test('Межі noiseLevel 0 і 120 приймаються', async () => {
    for (const noiseLevel of [0, 120]) {
      const r = await send('POST', '/api/sensors', { ...valid, noiseLevel }); assert.equal(r.status, 201);
      await send('DELETE', '/api/sensors/' + r.body.id);
    }
  });
  await t.test('Порожня колекція — середнє 0', async () => {
    const all = await send('GET', '/api/sensors');
    for (const sensor of all.body) await send('DELETE', '/api/sensors/' + sensor.id);
    const r = await send('GET', '/api/sensors/stats');
    assert.deepEqual(r.body, { total: 0, active: 0, inactive: 0, averageNoiseLevel: 0 });
  });
});

