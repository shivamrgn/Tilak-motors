import { useForm } from 'react-hook-form';
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  Send,
} from 'lucide-react';
import SEO from '../components/common/SEO';
import siteConfig from '../config/site';
import { submitContactForm } from '../services/contactService';
import { useToast } from '../hooks/useToast';

export default function Contact() {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await submitContactForm(data);
      if (res?.success) {
        showToast(
          res.message || 'Message sent! Our team will contact you shortly.',
          'success'
        );
        reset();
      } else {
        showToast('Could not send message. Please call us directly.', 'error');
      }
    } catch {
      showToast('Network error while sending message. Please try again.', 'error');
    }
  };

  return (
    <>
      <SEO
        title="Contact Us"
        description={`Contact ${siteConfig.businessName} by phone, WhatsApp, email, or visit our office at ${siteConfig.contact.address}.`}
        path="/contact"
      />

      <section className="bg-navy text-white py-10 sm:py-12">
        <div className="container-app">
          <span className="text-xs font-bold uppercase tracking-wider text-amber">
            Get in Touch
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white mt-1">
            Contact {siteConfig.businessName}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
            Have a question about routes, truck availability, or custom
            contracts? Call, WhatsApp, or drop us a message.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-surface">
        <div className="container-app grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Contact Info + Map */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft space-y-4">
              <h2 className="font-heading text-xl font-bold text-navy">
                Direct Contact
              </h2>

              <a
                href={siteConfig.contact.phoneHref}
                className="flex items-start gap-3.5 rounded-xl bg-surface border border-slate-200 p-4 hover:border-amber transition-colors"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-amber">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Phone
                  </p>
                  <p className="font-heading text-base font-bold text-navy">
                    {siteConfig.contact.phoneDisplay}
                  </p>
                </div>
              </a>

              <a
                href={siteConfig.contact.getWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3.5 rounded-xl bg-green-50 border border-success/30 p-4 hover:bg-green-100/70 transition-colors"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success text-white">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-800">
                    WhatsApp Support
                  </p>
                  <p className="font-heading text-base font-bold text-green-900">
                    Chat on WhatsApp ({siteConfig.contact.whatsappDisplay})
                  </p>
                </div>
              </a>

              <div className="space-y-3 pt-2 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-amber-600 shrink-0 mt-1" aria-hidden="true" />
                  <a
                    href={siteConfig.contact.emailHref}
                    className="font-medium text-navy hover:underline break-all"
                  >
                    {siteConfig.contact.email}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-amber-600 shrink-0 mt-1" aria-hidden="true" />
                  <span>{siteConfig.contact.address}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-1" aria-hidden="true" />
                  <span>{siteConfig.contact.workingHours}</span>
                </div>
              </div>
            </div>

            {/* Embedded Google Map */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-soft">
              <iframe
                title={`${siteConfig.businessName} Office Location`}
                src={siteConfig.contact.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-60 border-0"
                allowFullScreen
              />
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-soft">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy mb-1">
              Send Us a Message
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Fill out the form below and our team will respond during working
              hours ({siteConfig.contact.workingHours}).
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-navy mb-1"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    {...register('name', { required: 'Name is required' })}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                  />
                  {errors.name && (
                    <p className="text-xs text-danger mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-semibold text-navy mb-1"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    {...register('phone', {
                      required: 'Phone number is required',
                      minLength: {
                        value: 10,
                        message: 'Enter a valid 10-digit phone number',
                      },
                    })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="text-xs text-danger mt-1">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-navy mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    {...register('email', {
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Enter a valid email address',
                      },
                    })}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                  />
                  {errors.email && (
                    <p className="text-xs text-danger mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-semibold text-navy mb-1"
                  >
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    {...register('subject', {
                      required: 'Subject is required',
                    })}
                    placeholder="e.g. Monthly factory transport"
                    className="w-full rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                  />
                  {errors.subject && (
                    <p className="text-xs text-danger mt-1">
                      {errors.subject.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-navy mb-1"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  {...register('message', {
                    required: 'Please write your message',
                  })}
                  placeholder="Share route, goods details, or any question..."
                  className="w-full rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                />
                {errors.message && (
                  <p className="text-xs text-danger mt-1">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-amber px-6 py-3 text-sm sm:text-base font-bold text-navy hover:bg-amber-400 transition-colors disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
