import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    businessName: { type: String, default: 'TilakMotors' },
    tagline: { type: String, default: 'Aapka Maal, Hamari Zimmedari' },
    phone: { type: String, default: '+91 98765 43210' },
    whatsapp: { type: String, default: '+91 98765 43210' },
    email: { type: String, default: 'info@tilakmotors.example' },
    address: {
      type: String,
      default: 'Plot no 103 shop no 2, APMC Market, Navi Mumbai, Maharashtra 400703',
    },
    gstNumber: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    notifications: {
      emailOnNewBooking: { type: Boolean, default: true },
      emailOnQuoteSent: { type: Boolean, default: true },
      emailOnStatusChange: { type: Boolean, default: true },
    },
    emailTemplates: {
      enquiryAckSubject: {
        type: String,
        default: 'Enquiry received – {{bookingId}} | TilakMotors',
      },
      quoteSubject: {
        type: String,
        default: 'Your transport quote – {{quoteId}} | TilakMotors',
      },
    },
  },
  { timestamps: true }
);

export const Settings =
  mongoose.models.Settings || mongoose.model('Settings', settingsSchema);
