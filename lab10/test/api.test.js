import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

test('HTTP API: основні та додаткові маршрути', { timeout: 20000 }, async t => {
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const finished = once(child, 'exit');
      child.kill();
      await finished;
    }
  });
  let output = '';
  let errors = '';
  child.stderr.on('data', chunk => { errors += chunk; });
  const port = await new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('exit', code => reject(new Error('Server exited: ' + code + ' ' + errors)));
    child.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/Server is running on port (\d+)/);
      if (match) resolve(Number(match[1]));
    });
  });
  const get = async path => {
    const response = await fetch('http://127.0.0.1:' + port + path);
    assert.match(response.headers.get('content-type'), /application\/json/);
    return { status: response.status, body: await response.json() };
  };

  await t.test('GET / — повідомлення, 200', async () => {
    assert.deepEqual(await get('/'), { status: 200, body: { message: 'Acoustic Watch API is running' } });
  });
  await t.test('GET /api/sensors — усі п’ять датчиків', async () => {
    const result = await get('/api/sensors');
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.map(sensor => sensor.id), [1, 2, 3, 4, 5]);
  });
  await t.test('GET /api/sensors/1 — конкретний датчик', async () => {
    const result = await get('/api/sensors/1');
    assert.equal(result.status, 200);
    assert.equal(result.body.name, 'Сенсор Центр');
    assert.equal(result.body.noiseLevel, 72);
  });
  await t.test('Невідомий і некоректний ID — JSON 404', async () => {
    for (const id of ['999', 'abc', '1.5', '-1', '9007199254740993']) {
      assert.deepEqual(await get('/api/sensors/' + id), { status: 404, body: { message: 'Sensor not found' } });
    }
  });
  await t.test('Активні датчики — тільки ID 1, 2, 4, 5', async () => {
    const result = await get('/api/sensors/active');
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.map(sensor => sensor.id), [1, 2, 4, 5]);
  });
  await t.test('Статистика — середнє 66.4, мінімум 58, максимум 76', async () => {
    assert.deepEqual(await get('/api/sensors/stats'), {
      status: 200,
      body: { total: 5, active: 4, inactive: 1, averageNoiseLevel: 66.4, minNoiseLevel: 58, maxNoiseLevel: 76 }
    });
  });
  await t.test('Вибірка району — обидва сихівські датчики', async () => {
    const result = await get('/api/sensors/district/' + encodeURIComponent('сихівський'));
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.map(sensor => sensor.id), [2, 5]);
  });
  await t.test('Невідомий район — порожній масив, 200', async () => {
    assert.deepEqual(await get('/api/sensors/district/' + encodeURIComponent('Невідомий')), { status: 200, body: [] });
  });
  await t.test('Невідомий маршрут — JSON 404', async () => {
    assert.deepEqual(await get('/missing'), { status: 404, body: { message: 'Route not found' } });
  });
  await t.test('Некоректний JSON — 400', async () => {
    const response = await fetch('http://127.0.0.1:' + port + '/api/sensors', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken'
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { message: 'Invalid JSON' });
  });
});

