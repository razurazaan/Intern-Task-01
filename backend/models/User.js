const mongoose = require('mongoose');

/* ── Counter (auto-increment userId) ─────────────────────────── */
const counterSchema = new mongoose.Schema({
  name:  { type: String, required: true },
  value: { type: Number, default: 0 },
});
const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);

/* ── User Schema ─────────────────────────────────────────────── */
const UserSchema = new mongoose.Schema(
  {
    userId: { type: Number, unique: true, min: 1 },

    name: {
      type:      String,
      required:  [true, 'Name is required.'],
      trim:      true,
      minlength: [2,  'Name must be at least 2 characters.'],
      maxlength: [50, 'Name must not exceed 50 characters.'],
    },

    age: {
      type:    Number,
      required:[true, 'Age is required.'],
      min:     [1,   'Age must be at least 1.'],
      max:     [120, 'Age must not exceed 120.'],
    },

    number: {
      type:      String,
      required:  [true, 'Phone number is required.'],
      trim:      true,
      match:     [/^\+?[\d\s\-().]{10,20}$/, 'Phone number must be at least 10 digits.'],
    },

    address: {
      type:      String,
      required:  [true, 'Address is required.'],
      trim:      true,
      minlength: [5,   'Address must be at least 5 characters.'],
      maxlength: [200, 'Address must not exceed 200 characters.'],
    },
  },
  { timestamps: true }
);

/* ── Auto-increment userId on new document ───────────────────── */
UserSchema.pre('save', async function () {
  if (this.isNew) {
    const counter = await Counter.findOneAndUpdate(
      { name: 'userId' },
      { $inc: { value: 1 } },
      { new: true, upsert: true }
    );
    this.userId = counter.value;
  }
});

module.exports = mongoose.model('User', UserSchema);