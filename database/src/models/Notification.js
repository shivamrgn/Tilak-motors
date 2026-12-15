const mongoose = require('mongoose');

/**
 * In-app notifications for Admin/Staff dashboard bell.
 */
const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['new_enquiry', 'quote_response', 'doc_expiry', 'status_update'],
    },
    title: String,
    message: String,
    link: String, // e.g. /admin/bookings/<id>
    isRead: { type: Boolean, default: false },
    forUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

notificationSchema.index({ isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
