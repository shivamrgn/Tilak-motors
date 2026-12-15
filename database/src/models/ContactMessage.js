const mongoose = require('mongoose');

/**
 * Public contact form submissions from /contact.
 */
const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: String,
    email: String,
    subject: String,
    message: { type: String, required: true, maxlength: 1000 },
    isHandled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
