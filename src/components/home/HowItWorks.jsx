import { FileText, BadgeIndianRupee, Truck, CheckCircle2 } from 'lucide-react';

const steps = [
  {
    step: '01',
    title: 'Send Enquiry',
    description:
      'Share pickup city, delivery city, goods type, and preferred truck size online or via call.',
    icon: FileText,
  },
  {
    step: '02',
    title: 'Get Quote',
    description:
      'Our dispatch team calls or WhatsApps you with a clear, all-inclusive price quote.',
    icon: BadgeIndianRupee,
  },
  {
    step: '03',
    title: 'Truck Assigned',
    description:
      'Once confirmed, we assign a verified truck and share driver & tracking details.',
    icon: Truck,
  },
  {
    step: '04',
    title: 'Delivered Safely',
    description:
      'Track updates along the route until your goods reach the destination on time.',
    icon: CheckCircle2,
  },
];

export default function HowItWorks() {
  return (
    <section className="py-14 sm:py-16 bg-white border-y border-slate-200/70">
      <div className="container-app">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Simple Booking Process
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mt-1">
            How It Works
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            No complicated online checkout — request a quote and our team
            handles everything.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-xl bg-surface border border-slate-200 p-6 hover:shadow-soft transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-amber">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-heading text-2xl font-extrabold text-slate-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-navy mb-1.5">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
