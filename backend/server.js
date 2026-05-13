const express      = require('express');
const mongoose     = require('mongoose');
const cors         = require('cors');
const errorHandler = require('./middleware/errorHandler');
require('dotenv').config();

const app = express();

/* ── Middleware ─────────────────────────────────────────────── */
app.use(cors());
app.use(express.json());

/* ── Routes ─────────────────────────────────────────────────── */
app.use('/api/users', require('./routes/users'));

/* ── 404 for unknown routes ─────────────────────────────────── */
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found.` });
});

/* ── Global error handler (must be last) ────────────────────── */
app.use(errorHandler);

/* ── Database + Start ───────────────────────────────────────── */
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/usersdb')
  .then(() => {
    console.log('✅ MongoDB Connected');
    app.listen(5000, () => console.log('🚀 Server running on port 5000'));
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });