const express    = require('express');
const mongoose   = require('mongoose');
const { body, query } = require('express-validator');

const router     = express.Router();
const User       = require('../models/User');
const validate   = require('../middleware/validate');

/* ── Validation rule sets ───────────────────────────────────── */
const userRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required.')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters.')
    .matches(/^[a-zA-Z\s'-]+$/).withMessage('Name can only contain letters, spaces, hyphens, or apostrophes.'),

  body('age')
    .notEmpty().withMessage('Age is required.')
    .isInt({ min: 1, max: 120 }).withMessage('Age must be a number between 1 and 120.'),

  body('number')
    .trim()
    .notEmpty().withMessage('Phone number is required.')
    .matches(/^\+?[\d\s\-().]{10,20}$/).withMessage('Phone number must be at least 10 digits.'),

  body('address')
    .trim()
    .notEmpty().withMessage('Address is required.')
    .isLength({ min: 5, max: 200 }).withMessage('Address must be 5–200 characters.'),
];

const searchRules = [
  query('search')
    .optional()
    .trim()
    .isLength({ max: 20 }).withMessage('Search query too long.'),
];

/* ── Helper: parse user_XX → number ────────────────────────── */
function parseSearchId(q) {
  if (!q) return null;
  const lower = q.toLowerCase().trim();
  const match = lower.match(/^(?:user_)?0*(\d+)$/);
  return match ? parseInt(match[1], 10) : null;
}

/* ── GET /api/users?search=user_01 ─────────────────────────── */
router.get('/', ...searchRules, validate, async (req, res, next) => {
  try {
    const legacy = await User.find({ userId: { $exists: false } }).sort({ _id: 1 });
    if (legacy.length > 0) {
      const Counter = mongoose.model('Counter');
      for (const u of legacy) {
        const counter = await Counter.findOneAndUpdate(
          { name: 'userId' },
          { $inc: { value: 1 } },
          { new: true, upsert: true }
        );
        await User.updateOne({ _id: u._id }, { $set: { userId: counter.value } });
      }
    }

    const filter = {};
    const searchId = parseSearchId(req.query.search);
    if (searchId !== null) filter.userId = searchId;

    const users = await User.find(filter).sort({ userId: 1 });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

/* ── POST /api/users ────────────────────────────────────────── */
router.post('/', ...userRules, validate, async (req, res, next) => {
  try {
    const { name, age, number, address } = req.body;
    const user = new User({ name, age: Number(age), number, address });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
});

/* ── PUT /api/users/:id/address ─────────────────────────────── */
router.put('/:id/address',
  body('address')
    .trim()
    .notEmpty().withMessage('Address is required.')
    .isLength({ min: 5, max: 200 }).withMessage('Address must be 5–200 characters.'),
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { address: req.body.address },
        { new: true, runValidators: true }
      );
      if (!user) return res.status(404).json({ message: 'User not found.' });
      res.json(user);
    } catch (err) {
      next(err);
    }
  }
);

/* ── PUT /api/users/:id ─────────────────────────────────────── */
router.put('/:id', ...userRules, validate, async (req, res, next) => {
  try {
    const { name, age, number, address } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, age: Number(age), number, address },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

/* ── DELETE /api/users/:id ──────────────────────────────────── */
router.delete('/:id', async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;