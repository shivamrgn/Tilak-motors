import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  MapPin,
  Route,
  Truck,
  Boxes,
  PackageCheck,
  Factory,
  CheckCircle2,
} from 'lucide-react';
import SEO from '../components/common/SEO';
import BookingCTA from '../components/common/BookingCTA';
import { mockServices } from '../mocks/data';
import siteConfig from '../config/site';

const iconMap = {
  MapPin,
  Route,
  Truck,
  Boxes,
  PackageCheck,
  Factory,
};

export default function Services() {
  const { hash } = useLocation();
  const activeId = hash ? hash.replace('#', '') : '';

  useEffect(() => {
    if (!activeId) return;
    const el = document.getElementById(activeId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeId]);

  return (
    <>
      <SEO
        title="Transport & Logistics Services"
        description="Local, Interstate, Full Truck Load (FTL), Part Truck Load (PTL), Commercial, and Industrial goods transport across India."
        path="/services"
      />

      <section className="bg-navy text-white py-10 sm:py-12">
        <div className="container-app">
          <span className="text-xs font-bold uppercase tracking-wider text-amber">
            End-to-End Freight Solutions
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white mt-1">
            Our Transport Services
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
            Whether you need a single mini truck within the city or a 32ft
            trailer for interstate factory cargo, {siteConfig.businessName} has
            you covered.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-surface">
        <div className="container-app">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockServices.map((service) => {
              const Icon = iconMap[service.iconName] || Truck;
              const isHighlighted = activeId === service.id;
              return (
                <article
                  key={service.id}
                  id={service.id}
                  className={`scroll-mt-24 bg-white rounded-xl border p-6 shadow-soft hover:shadow-card transition-all duration-200 flex flex-col ${
                    isHighlighted
                      ? 'border-amber ring-2 ring-amber/40'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-amber mb-4">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="font-heading text-xl font-bold text-navy mb-2">
                    {service.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed flex-1">
                    {service.description}
                  </p>

                  <div className="my-5 rounded-xl bg-surface border border-slate-100 p-3.5 flex items-start gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 text-success shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-navy block">
                        Best for:
                      </span>
                      <span className="text-slate-600">{service.bestFor}</span>
                    </div>
                  </div>

                  <BookingCTA
                    label="Request Quote"
                    to={`/book?service=${encodeURIComponent(service.title)}`}
                    variant="primary"
                    size="sm"
                    className="w-full"
                  />
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
