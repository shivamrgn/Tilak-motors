import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { mockFaqs } from '../../mocks/data';

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="py-14 sm:py-16 bg-white border-t border-slate-200/70">
      <div className="container-app max-w-3xl">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Got Questions?
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {mockFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className="rounded-xl border border-slate-200 bg-surface overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-heading font-semibold text-navy hover:bg-slate-100/70 transition-colors"
                >
                  <span className="text-sm sm:text-base">{faq.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-amber-600 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-200/60 bg-white">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
