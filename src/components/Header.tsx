import { Moon, Sun } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import type { NavSectionId } from '../utils/finance';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
}

const NAV_ITEMS: { id: NavSectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'goals', label: 'Goals' },
  { id: 'calculators', label: 'Calculators' },
  { id: 'reminders', label: 'Reminders' },
  { id: 'contact', label: 'Contact' },
];

export function Header({ isDark, onToggleTheme, activeSection, onSelectSection }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="px-page-margin md:px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-sm max-w-5xl mx-auto w-full">
        <a
          href="#home"
          onClick={() => onSelectSection('home')}
          className="flex flex-col shrink-0"
        >
          <span className="font-headline text-title-lg text-light-primary dark:text-dark-primary whitespace-nowrap">
            Nivesh by Radhe
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
            Kanpur, Uttar Pradesh
          </span>
        </a>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm sm:px-gutter-md min-h-[44px] rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm transition-colors duration-state-change ease-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high whitespace-nowrap shrink-0"
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          <a
            href="https://wa.me/919569862667?text=Namaste%20Radhe%2C%20I%20want%20to%20understand%20savings%20and%20insurance."
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message Nivesh by Radhe on WhatsApp"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] rounded-md bg-whatsapp hover:bg-whatsapp-hover text-on-whatsapp border border-[#09554C]/40 dark:border-white/15 shadow-sm hover:shadow font-label text-[14px] font-semibold tracking-[0.01em] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="w-[17px] h-[17px] shrink-0" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      <nav
        aria-label="Primary navigation"
        className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-page-margin md:px-gutter-lg"
      >
        <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-x-gutter-md md:gap-x-gutter-lg gap-y-gutter-xs py-gutter-xs">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={
                  isActive
                    ? 'font-label text-label-sm text-light-primary dark:text-dark-primary underline underline-offset-4 py-gutter-xs whitespace-nowrap shrink-0'
                    : 'font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary py-gutter-xs transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0'
                }
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
