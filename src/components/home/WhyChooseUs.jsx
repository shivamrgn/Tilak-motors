import {
  UserCheck,
  Clock,
  Shield,
  IndianRupee,
  Globe,
  Headphones,
} from 'lucide-react';

const reasons = [
  {
    title: 'Verified Drivers',
    description:
      'Experienced, KYC-verified drivers familiar with national highways and city routes.',
    icon: UserCheck,
  },
  {
    title: 'On-Time Delivery',
    description:
      'Disciplined dispatch schedules and proactive route coordination to avoid delays.',
    icon: Clock,
  },
  {
    title: 'Goods Safety First',
    description:
      'Proper tarpaulin, lashing, and covered container options to protect your cargo.',
    icon: Shield,
  },
  {
    title: 'Transparent Pricing',
    description:
      'Upfront, honest quotes discussed clearly before dispatch — zero hidden charges.',
    icon: IndianRupee,
  },
  {
    title: 'All-India Coverage',
    description:
      'Own and attached truck network connecting major industrial hubs and cities across India.',
    icon: Globe,
  },
  {
    title: '24×7 Support',
    description:
      'Dedicated phone and WhatsApp assistance for status updates and urgent enquiries.',
    icon: Headphones,
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-14 sm:py-16 bg-navy text-white">
      <div className="container-app">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-amber">
            The TilakMotors Promise
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mt-1">
            Why Businesses Trust Us
          </h2>
          <p className="text-sm sm:text-base text-slate-300 mt-2">
            Built for traders, manufacturers, and retailers who need dependable
            transport every single day.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <div
                key={reason.title}
                className="rounded-xl bg-navy-800/80 border border-white/10 p-6 hover:border-amber/40 transition-colors"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber/15 text-amber mb-4">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-bold text-white mb-1.5">
                  {reason.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {reason.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
