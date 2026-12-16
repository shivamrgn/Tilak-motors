import { Link } from 'react-router-dom';
import {
  Truck,
  Phone,
  Mail,
  MapPin,
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Lock,
} from 'lucide-react';
import siteConfig from '../../config/site';
import { mockServices } from '../../mocks/data';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy text-slate-300 border-t border-navy-700">
      <div className="container-app py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Brand & Short About */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber text-navy">
                <Truck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block font-heading text-lg font-bold text-white">
                  {siteConfig.businessName}
                </span>
                <span className="block text-xs text-amber-400 font-medium">
                  {siteConfig.tagline}
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-300">
              {siteConfig.description}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TilakMotors on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-800 text-slate-300 hover:bg-amber hover:text-navy transition-colors"
              >
                <Facebook className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TilakMotors on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-800 text-slate-300 hover:bg-amber hover:text-navy transition-colors"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={siteConfig.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TilakMotors on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-800 text-slate-300 hover:bg-amber hover:text-navy transition-colors"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="font-heading text-base font-semibold text-white mb-4">
              Quick Links
            </h2>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="hover:text-amber transition-colors inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/book"
                  className="text-amber font-medium hover:underline inline-block"
                >
                  Get a Free Quote
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="hover:text-amber transition-colors inline-flex items-center gap-1.5"
                >
                  <Lock className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
                  <span>Owner / Staff Login</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h2 className="font-heading text-base font-semibold text-white mb-4">
              Our Services
            </h2>
            <ul className="space-y-2.5 text-sm">
              {mockServices.map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services#${service.id}`}
                    className="hover:text-amber transition-colors inline-block"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h2 className="font-heading text-base font-semibold text-white mb-4">
              Contact Us
            </h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={siteConfig.contact.phoneHref}
                  className="flex items-start gap-2.5 hover:text-amber transition-colors"
                >
                  <Phone className="h-4 w-4 text-amber shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{siteConfig.contact.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.emailHref}
                  className="flex items-start gap-2.5 hover:text-amber transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-amber shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{siteConfig.contact.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-amber shrink-0 mt-0.5" aria-hidden="true" />
                <span>{siteConfig.contact.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-amber shrink-0 mt-0.5" aria-hidden="true" />
                <span>{siteConfig.contact.workingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {year} {siteConfig.businessName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>{siteConfig.serviceArea} Transport &amp; Logistics</span>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-amber transition-colors font-medium"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
