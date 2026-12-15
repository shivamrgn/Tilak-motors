import { motion } from 'framer-motion';
import { Phone, ShieldCheck } from 'lucide-react';
import siteConfig from '../../config/site';
import BookingCTA from '../common/BookingCTA';

export default function HeroSection() {
  return (
    <section className="relative bg-navy text-white overflow-hidden">
      {/* Subtle decorative gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(245,166,35,0.16),_transparent_55%)]"
      />

      <div className="container-app relative py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-navy-800 border border-amber/30 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-amber-400">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{siteConfig.tagline} • All India Service</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              India Bhar Me Bharosemand Truck Transport
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              From local city pickups to full-load interstate deliveries,{' '}
              {siteConfig.businessName} moves your commercial and industrial
              goods safely with our own and attached fleet. Transparent quotes,
              zero hidden charges.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <BookingCTA label="Get a Free Quote" size="lg" />
              <a
                href={siteConfig.contact.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/25 bg-white/5 px-6 py-3.5 text-base font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <Phone className="h-4 w-4 text-amber" aria-hidden="true" />
                <span>Call Now ({siteConfig.contact.phoneDisplay})</span>
              </a>
            </div>

            {/* 3 Quick Stats */}
            <div className="grid grid-cols-3 gap-2 sm:gap-6 pt-4 border-t border-white/15">
              {siteConfig.stats.map((stat) => (
                <div key={stat.label} className="min-w-0">
                  <p className="font-heading text-xl sm:text-3xl font-extrabold text-amber">
                    {stat.value}
                  </p>
                  <p className="text-[11px] sm:text-sm text-slate-300 mt-0.5 leading-snug">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-card border border-white/10 bg-navy-950">
              <img
                src="/images/trucks/hero-truck.svg"
                alt="TilakMotors all-India container transport truck on highway"
                className="w-full h-auto object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
