import { Award, ShieldCheck, Truck, Users, Target } from 'lucide-react';
import SEO from '../components/common/SEO';
import BookingCTA from '../components/common/BookingCTA';
import siteConfig from '../config/site';
import { mockTeam } from '../mocks/data';

const credentials = [
  'All-India National Permit Fleet',
  'GST Registered Transport Operator',
  'KYC-Verified Drivers & Partner Owners',
  'Optional Goods Transit Insurance Support',
];

export default function About() {
  return (
    <>
      <SEO
        title="About Us"
        description={`Learn about ${siteConfig.businessName} — over 10 years of reliable All-India truck transport, owned & attached fleet, and dedicated logistics team.`}
        path="/about"
      />

      {/* Header */}
      <section className="bg-navy text-white py-10 sm:py-14">
        <div className="container-app max-w-4xl">
          <span className="text-xs font-bold uppercase tracking-wider text-amber">
            Our Story &amp; Mission
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white mt-1">
            About {siteConfig.businessName}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
            Built on the promise of &ldquo;{siteConfig.tagline}&rdquo;,{' '}
            {siteConfig.businessName} combines our own well-maintained trucks
            with a vetted network of attached partner vehicles to move goods
            reliably from any pickup point to any delivery destination across
            India.
          </p>
        </div>
      </section>

      {/* Numbers */}
      <section className="py-10 bg-white border-b border-slate-200">
        <div className="container-app">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {siteConfig.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl bg-surface border border-slate-200 p-6 text-center shadow-soft"
              >
                <p className="font-heading text-3xl sm:text-4xl font-extrabold text-navy">
                  {stat.value}
                </p>
                <p className="text-sm font-medium text-slate-600 mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story & Mission */}
      <section className="py-12 sm:py-16 bg-surface">
        <div className="container-app grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600">
              <Target className="h-4 w-4" aria-hidden="true" />
              <span>Why We Started</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy">
              Dependable Freight Without the Guesswork
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Businesses across India often struggle with hidden freight
              charges, unverified drivers, and poor communication after
              dispatch. {siteConfig.businessName} was founded to fix that with
              honest upfront quotes, verified trucks, and direct human support
              from pickup to delivery.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Whether it is a 0.75-ton mini truck for local city distribution or
              an 18-ton trailer for heavy industrial machinery, we treat every
              consignment as our own responsibility.
            </p>

            {/* Licenses / Insurance Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {credentials.map((badge) => (
                <div
                  key={badge}
                  className="flex items-center gap-2.5 rounded-xl bg-white border border-slate-200 px-3.5 py-3 text-xs sm:text-sm font-semibold text-navy shadow-sm"
                >
                  <ShieldCheck
                    className="h-4 w-4 text-success shrink-0"
                    aria-hidden="true"
                  />
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl overflow-hidden shadow-card border border-slate-200 bg-navy">
              <img
                src="/images/trucks/hero-truck.svg"
                alt="TilakMotors fleet ready for dispatch"
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-soft">
                <img
                  src="/images/trucks/container.svg"
                  alt="TilakMotors 20ft weatherproof container"
                  loading="lazy"
                  className="w-full h-32 object-cover"
                />
              </div>
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-soft">
                <img
                  src="/images/trucks/open-body.svg"
                  alt="TilakMotors 17ft open body truck"
                  loading="lazy"
                  className="w-full h-32 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-12 sm:py-16 bg-white border-t border-slate-200">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Leadership &amp; Operations
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mt-1">
              Meet Our Core Team
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {mockTeam.map((member) => (
              <div
                key={member.name}
                className="rounded-xl bg-surface border border-slate-200 p-6 text-center shadow-soft"
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-navy text-amber">
                  <Users className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-bold text-navy">
                  {member.name}
                </h3>
                <p className="text-xs font-semibold text-amber-700 mt-0.5">
                  {member.role}
                </p>
                <p className="text-sm text-slate-600 mt-2">
                  {member.experience}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <BookingCTA label="Book a Truck with Us" size="lg" />
          </div>
        </div>
      </section>
    </>
  );
}
