/**
 * Central Business Configuration for TilakMotors
 * --------------------------------------------
 * Edit this single file to update business name, contact info,
 * stats, working hours, social links, and SEO defaults across the entire site.
 */

const rawPhone = import.meta.env.VITE_PHONE || '+91 98765 43210';
const cleanTel = rawPhone.replace(/[^+\d]/g, '');
const rawWhatsapp = import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210';
const cleanWhatsapp = rawWhatsapp.replace(/\D/g, '');

export const siteConfig = {
  businessName: 'TilakMotors',
  tagline: 'Aapka Maal, Hamari Zimmedari',
  description:
    'Trusted All-India transport and logistics partner moving commercial and industrial goods from pickup to delivery using our own and attached fleet.',
  serviceArea: 'All India',
  bookingModel:
    'Send an enquiry and our team calls or WhatsApps you with a transparent price quote — no upfront online payment required.',

  contact: {
    phoneDisplay: '+91 98765 43210',
    phoneHref: `tel:${cleanTel}`,
    whatsappDisplay: '+91 98765 43210',
    whatsappNumber: cleanWhatsapp,
    whatsappDefaultMessage:
      'Hello TilakMotors, I need a truck transport quote.',
    getWhatsappUrl(customMessage) {
      const msg = encodeURIComponent(
        customMessage || this.whatsappDefaultMessage
      );
      return `https://wa.me/${this.whatsappNumber}?text=${msg}`;
    },
    email: 'info@tilakmotors.example',
    emailHref: 'mailto:info@tilakmotors.example',
    address: 'Plot no 103 shop no 2, APMC Market, Navi Mumbai, Maharashtra 400703',
    workingHours: 'Mon–Sat, 8:00 AM – 8:00 PM',
    mapsEmbedUrl:
      import.meta.env.VITE_MAPS_EMBED_URL ||
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3671.939!2d72.5714!3d23.0225!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDAxJzIxLjAiTiA3MsKwMzQnMTcuMCJF!5e0!3m2!1sen!2sin!4v1700000000000',
  },

  stats: [
    { label: 'Years Experience', value: '10+' },
    { label: 'Trips Completed', value: '600+' },
    { label: 'Trucks in Fleet', value: '5+' },
  ],

  navLinks: [
    { label: 'Home', to: '/' },
    { label: 'Fleet', to: '/fleet' },
    { label: 'Services', to: '/services' },
    { label: 'Track Shipment', to: '/track' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],

  majorRoutes: [
    'Delhi NCR ↔ Mumbai',
    'Ahmedabad ↔ Bengaluru',
    'Pune ↔ Chennai',
    'Surat ↔ Kolkata',
    'Jaipur ↔ Hyderabad',
    'Indore ↔ Delhi NCR',
    'Nagpur ↔ Ahmedabad',
    'Ludhiana ↔ Mumbai',
  ],

  social: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
  },

  seo: {
    siteUrl: 'https://tilakmotors.example',
    defaultTitle: 'TilakMotors — Reliable All-India Truck Transport & Logistics',
    defaultDescription:
      'TilakMotors offers dependable pickup-to-delivery goods transport across India with our own and attached trucks. Get a transparent quote today.',
    ogImage: '/og-placeholder.svg',
  },

  trackingNote:
    'Status is updated manually by our team. Live GPS tracking coming soon.',
};

export default siteConfig;
