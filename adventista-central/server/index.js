// Servidor único: API de inicio de sesión + aplicación web exportada por Expo.
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const { ADMIN_PASSWORD, CENTRAL_PASSWORD, PORT = 3000 } = process.env;

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'Adventista Central' }));

app.post('/login', (req, res) => {
  const password = String((req.body && req.body.password) || '');
  if (ADMIN_PASSWORD && password === ADMIN_PASSWORD) {
    return res.json({ role: 'admin' });
  }
  if (CENTRAL_PASSWORD && password === CENTRAL_PASSWORD) {
    return res.json({ role: 'member' });
  }
  return res.status(401).json({ error: 'Contraseña incorrecta' });
});

const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) res.status(503).send('La aplicación todavía no está compilada. Revisa el registro de Build en Render.');
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Adventista Central escuchando en el puerto ${PORT}`);
});
