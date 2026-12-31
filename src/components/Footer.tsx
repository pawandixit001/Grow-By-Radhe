import { WhatsAppIcon } from './WhatsAppIcon';
import type { NavSectionId } from '../utils/finance';

interface FooterProps {
  onSelectSection: (section: NavSectionId) => void;
}

const FOOTER_LINKS: { id: NavSectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'goals', label: 'Goals' },
  { id: 'calculators', label: 'Calculators' },
  { id: 'reminders', label: 'Reminders' },
  { id: 'contact', label: 'Contact' },
];

export function Footer({ onSelectSection }: FooterProps) {
  return (
    <>
      <footer className="bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container border-t border-transparent dark:border-dark-outline-variant px-page-margin md:px-gutter-lg py-gutter-xl mt-auto">
        <div className="max-w-5xl mx-auto flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-title-lg text-light-on-primary dark:text-dark-on-primary-container">
              Nivesh by Radhe
            </span>
            <span className="font-label text-label-sm text-light-on-primary-container dark:text-dark-on-surface-variant">
              Kanpur, Uttar Pradesh
            </span>
          </div>

          <div className="p-gutter-md rounded bg-light-primary-container dark:bg-dark-surface-container-low">
            <p className="font-label text-label-sm text-light-on-primary-container dark:text-dark-on-surface-variant text-pretty">
              Disclaimer: Nivesh by Radhe is an independent financial education and awareness platform. We are not a SEBI-registered Investment Adviser, nor do we currently hold an LIC Agent Code or AMFI ARN. Nothing on this website is investment advice, a stock tip, or a solicitation to buy any financial product. Mutual fund investments are subject to market risks. Market data is delayed and for educational awareness only.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-gutter-md gap-y-gutter-xs">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => onSelectSection(link.id)}
                className="font-label text-label-sm text-light-on-primary dark:text-dark-on-primary-container underline hover:opacity-80 transition-opacity"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {/* Sticky Mobile WhatsApp Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin pt-gutter-sm pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="max-w-5xl mx-auto">
          <a
            href="https://wa.me/919569862667?text=Namaste%20Radhe%2C%20I%20have%20a%20question%20about%20family%20savings."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-md bg-whatsapp hover:bg-whatsapp-hover text-on-whatsapp border border-[#09554C]/40 dark:border-white/15 shadow-sm hover:shadow font-label text-[14px] font-semibold tracking-[0.01em] transition-all duration-150 active:scale-[0.98] whitespace-nowrap"
          >
            <WhatsAppIcon className="w-[18px] h-[18px] shrink-0" />
            <span>Message on WhatsApp</span>
          </a>
        </div>
      </div>
    </>
  );
}
