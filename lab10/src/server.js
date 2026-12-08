import express from 'express';
import sensors from './data/sensors.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running' });
});

app.get('/api/sensors', (req, res) => {
  res.json(sensors);
});

// Конкретні шляхи розміщено перед /:id, щоб "active" не сприймався як ID.
app.get('/api/sensors/active', (req, res) => {
  res.json(sensors.filter(sensor => sensor.status === 'active'));
});

app.get('/api/sensors/stats', (req, res) => {
  const levels = sensors.map(sensor => sensor.noiseLevel);
  const total = sensors.length;
  const active = sensors.filter(sensor => sensor.status === 'active').length;
  res.json({
    total,
    active,
    inactive: total - active,
    averageNoiseLevel: total ? Number((levels.reduce((sum, value) => sum + value, 0) / total).toFixed(2)) : null,
    minNoiseLevel: total ? Math.min(...levels) : null,
    maxNoiseLevel: total ? Math.max(...levels) : null
  });
});

app.get('/api/sensors/district/:district', (req, res) => {
  const district = req.params.district.trim().toLocaleLowerCase('uk-UA');
  const result = sensors.filter(sensor => sensor.district.toLocaleLowerCase('uk-UA') === district);
  // Порожня вибірка є успішним результатом запиту колекції.
  res.json(result);
});

app.get('/api/sensors/:id', (req, res) => {
  const rawId = req.params.id;
  const sensorId = Number(rawId);
  const sensor = /^\d+$/.test(rawId) && Number.isSafeInteger(sensorId)
    ? sensors.find(item => item.id === sensorId)
    : undefined;

  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }
  res.json(sensor);
});

// Єдиний JSON-формат для невідомих маршрутів.
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Express розпізнає обробник помилок за чотирма параметрами.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON' });
  }
  console.error(error);
  res.status(500).json({ message: 'Internal server error' });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${server.address().port}`);
});

server.on('error', error => {
  console.error('Server failed to start:', error.message);
  process.exitCode = 1;
});

