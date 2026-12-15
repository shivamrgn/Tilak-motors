const mongoose = require('mongoose');

/**
 * Admin and Staff user accounts.
 * Sensitive fields (passwordHash, resetTokenHash, refreshTokenHash) are hidden by default.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'staff'], default: 'staff' },
    isActive: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: true },
    lastLogin: Date,
    failedAttempts: { type: Number, default: 0 },
    lockUntil: Date,
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: Date,
    refreshTokenHash: { type: String, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
