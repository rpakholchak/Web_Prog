import { Router } from 'express';
import sensors from '../data/sensors.js';

const router = Router();
let nextId = Math.max(0, ...sensors.map(sensor => sensor.id)) + 1;

function validSensor(data) {
  return data !== null && typeof data === 'object' && !Array.isArray(data)
    && typeof data.name === 'string' && data.name.trim() !== ''
    && typeof data.district === 'string' && data.district.trim() !== ''
    && typeof data.noiseLevel === 'number' && Number.isFinite(data.noiseLevel)
    && data.noiseLevel >= 0 && data.noiseLevel <= 120
    && (data.status === 'active' || data.status === 'inactive');
}

function parseId(value) {
  const id = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(id) && id > 0 ? id : null;
}

function sensorFields(data) {
  return { name: data.name.trim(), district: data.district.trim(),
    noiseLevel: data.noiseLevel, status: data.status };
}

// Фільтри поєднуються через && і не змінюють початковий масив.
router.get('/', (req, res) => {
  const { status, district } = req.query;
  if ((status !== undefined && (typeof status !== 'string' || !['active', 'inactive'].includes(status)))
    || (district !== undefined && (typeof district !== 'string' || district.trim() === ''))) {
    return res.status(400).json({ message: 'Invalid filter parameters' });
  }
  const normalizedDistrict = district?.trim().toLocaleLowerCase('uk-UA');
  const result = sensors.filter(sensor =>
    (status === undefined || sensor.status === status)
    && (normalizedDistrict === undefined || sensor.district.toLocaleLowerCase('uk-UA') === normalizedDistrict));
  res.json(result);
});

// /stats та старі конкретні маршрути мають стояти перед /:id.
router.get('/stats', (req, res) => {
  const total = sensors.length;
  const active = sensors.filter(sensor => sensor.status === 'active').length;
  const sum = sensors.reduce((value, sensor) => value + sensor.noiseLevel, 0);
  res.json({ total, active, inactive: total - active,
    averageNoiseLevel: total ? Number((sum / total).toFixed(2)) : 0 });
});

// Сумісність із додатковими маршрутами лабораторної №10.
router.get('/active', (req, res) => {
  res.json(sensors.filter(sensor => sensor.status === 'active'));
});
router.get('/district/:district', (req, res) => {
  const district = req.params.district.trim().toLocaleLowerCase('uk-UA');
  res.json(sensors.filter(sensor => sensor.district.toLocaleLowerCase('uk-UA') === district));
});

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ message: 'Invalid sensor ID' });
  const sensor = sensors.find(item => item.id === id);
  if (!sensor) return res.status(404).json({ message: 'Sensor not found' });
  res.json(sensor);
});

router.post('/', (req, res) => {
  if (!validSensor(req.body)) return res.status(400).json({ message: 'Invalid sensor data' });
  const sensor = { id: nextId++, ...sensorFields(req.body) };
  sensors.push(sensor);
  res.status(201).json(sensor);
});

router.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ message: 'Invalid sensor ID' });
  const sensor = sensors.find(item => item.id === id);
  if (!sensor) return res.status(404).json({ message: 'Sensor not found' });
  if (!validSensor(req.body)) return res.status(400).json({ message: 'Invalid sensor data' });
  Object.assign(sensor, sensorFields(req.body));
  res.json(sensor);
});

router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ message: 'Invalid sensor ID' });
  const index = sensors.findIndex(item => item.id === id);
  if (index === -1) return res.status(404).json({ message: 'Sensor not found' });
  sensors.splice(index, 1);
  res.status(204).send();
});

export default router;

