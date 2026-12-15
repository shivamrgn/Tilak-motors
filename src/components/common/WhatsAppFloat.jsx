import { MessageCircle } from 'lucide-react';
import siteConfig from '../../config/site';

export default function WhatsAppFloat() {
  return (
    <a
      href={siteConfig.contact.getWhatsappUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp with ${siteConfig.businessName}`}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-success px-4 py-3 text-white shadow-card hover:bg-green-700 transition-all duration-200 hover:scale-105"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline text-sm font-semibold">WhatsApp</span>
    </a>
  );
}
