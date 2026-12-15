import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Route,
  Truck,
  Boxes,
  PackageCheck,
  Factory,
  ArrowRight,
  Quote,
  Phone,
  Navigation,
} from 'lucide-react';
import SEO from '../components/common/SEO';
import BookingCTA from '../components/common/BookingCTA';
import HeroSection from '../components/home/HeroSection';
import QuickQuoteStrip from '../components/home/QuickQuoteStrip';
import HowItWorks from '../components/home/HowItWorks';
import WhyChooseUs from '../components/home/WhyChooseUs';
import FaqAccordion from '../components/home/FaqAccordion';
import TruckCard from '../components/fleet/TruckCard';
import { TruckCardSkeleton } from '../components/ui/Skeleton';
import { getTrucks } from '../services/fleetService';
import { mockServices, mockTestimonials } from '../mocks/data';
import siteConfig from '../config/site';

const serviceIcons = {
  MapPin,
  Route,
  Truck,
  Boxes,
  PackageCheck,
  Factory,
};

export default function Home() {
  const [featuredTrucks, setFeaturedTrucks] = useState([]);
  const [loadingFleet, setLoadingFleet] = useState(true);

  useEffect(() => {
    let active = true;
    getTrucks({ status: 'Available', limit: 4 })
      .then((res) => {
        if (active && res?.success) {
          setFeaturedTrucks(res.data || []);
        }
      })
      .catch(() => {
        if (active) setFeaturedTrucks([]);
      })
      .finally(() => {
        if (active) setLoadingFleet(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: siteConfig.businessName,
    description: siteConfig.description,
    telephone: siteConfig.contact.phoneDisplay,
    email: siteConfig.contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.contact.address,
      addressCountry: 'IN',
    },
    areaServed: 'India',
    openingHours: siteConfig.contact.workingHours,
    url: siteConfig.seo.siteUrl,
  };

  return (
    <>
      <SEO
        title="Reliable All-India Truck Transport & Logistics"
        description={siteConfig.seo.defaultDescription}
        path="/"
        schema={localBusinessSchema}
      />

      <HeroSection />
      <QuickQuoteStrip />

      {/* Services Preview */}
      <section className="py-12 sm:py-16 bg-surface">
        <div className="container-app">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                What We Move
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mt-1">
                Transport &amp; Logistics Services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-amber-600 transition-colors"
            >
              <span>Explore all services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {mockServices.map((service) => {
              const Icon = serviceIcons[service.iconName] || Truck;
              return (
                <div
                  key={service.id}
                  className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft hover:shadow-card transition-all duration-200 flex flex-col"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy mb-4">
                    <Icon className="h-5 w-5 text-amber-600" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-navy mb-2">
                    {service.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed flex-1">
                    {service.description}
                  </p>
                  <p className="text-xs font-medium text-navy mt-4 pt-3 border-t border-slate-100">
                    <span className="text-slate-400">Best for: </span>
                    {service.bestFor}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <HowItWorks />

      {/* Featured Fleet */}
      <section className="py-14 sm:py-16 bg-surface">
        <div className="container-app">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Ready for Dispatch
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mt-1">
                Featured Available Fleet
              </h2>
            </div>
            <Link
              to="/fleet"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-amber-600 transition-colors"
            >
              <span>View full fleet</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {loadingFleet
              ? [1, 2, 3, 4].map((n) => <TruckCardSkeleton key={n} />)
              : featuredTrucks.map((truck) => (
                  <TruckCard key={truck._id} truck={truck} />
                ))}
          </div>
        </div>
      </section>

      <WhyChooseUs />

      {/* Coverage Section */}
      <section className="py-14 sm:py-16 bg-white border-b border-slate-200/70">
        <div className="container-app">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Pan-India Network
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy">
                All-India Route Coverage
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We operate across all major industrial corridors, mandis, and
                commercial hubs in India, with priority dispatch on high-demand
                interstate routes.
              </p>
              <BookingCTA label="Check Route & Get Quote" />
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {siteConfig.majorRoutes.map((route) => (
                  <div
                    key={route}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-surface px-4 py-3.5 shadow-sm"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber/15 text-amber-700">
                      <Navigation className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold text-navy">
                      {route}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-14 sm:py-16 bg-surface">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Customer Feedback
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mt-1">
              Trusted by Traders &amp; Factory Owners
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {mockTestimonials.map((item) => (
              <blockquote
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <Quote
                    className="h-7 w-7 text-amber mb-3"
                    aria-hidden="true"
                  />
                  <p className="text-base font-medium text-navy leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-5 pt-4 border-t border-slate-100">
                  <p className="font-heading text-sm font-bold text-navy">
                    {item.author}
                  </p>
                  <p className="text-xs text-slate-500">{item.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <FaqAccordion />

      {/* Final CTA Banner */}
      <section className="py-12 sm:py-16 bg-navy text-white">
        <div className="container-app text-center max-w-3xl">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-3">
            Ready to Move Your Goods?
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mb-6">
            Send your pickup and delivery details now and get a fast,
            transparent truck quote from our dispatch team.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <BookingCTA label="Get a Free Quote" size="lg" className="w-full sm:w-auto" />
            <a
              href={siteConfig.contact.phoneHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/25 px-6 py-3.5 text-base font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <Phone className="h-4 w-4 text-amber" aria-hidden="true" />
              <span>Call {siteConfig.contact.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
