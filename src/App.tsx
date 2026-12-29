import { lazy, Suspense, useEffect, useState } from 'react';
import { CalculatorsSection } from './components/CalculatorsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GoalsSection } from './components/GoalsSection';
import { Header } from './components/Header';
import { HeroAndAudience } from './components/HeroAndAudience';
import { LearnSection } from './components/LearnSection';
import { RemindersSection } from './components/RemindersSection';
import type { CalculatorTabId, NavSectionId } from './utils/finance';

const ChatAssistant = lazy(() =>
  import('./components/ChatAssistant').then((m) => ({ default: m.ChatAssistant })),
);

const SECTION_IDS: NavSectionId[] = [
  'home',
  'learn',
  'goals',
  'calculators',
  'reminders',
  'contact',
];

export default function App() {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
  );
  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const [calculatorTab, setCalculatorTab] = useState<CalculatorTabId>('sip');

  const handleToggleTheme = () => {
    const nextDark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', nextDark);
    setIsDark(nextDark);
    try {
      localStorage.setItem('nivesh-theme', nextDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  };

  const handleOpenCalculator = (tab: CalculatorTabId) => {
    setCalculatorTab(tab);
    setActiveSection('calculators');
  };

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      {
        rootMargin: '-120px 0px -50% 0px',
        threshold: [0.1, 0.25, 0.5],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background pb-24 md:pb-0">
      <Header
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

      <main className="flex-1 flex flex-col">
        <HeroAndAudience
          onNavigate={setActiveSection}
          onOpenCalculator={handleOpenCalculator}
        />
        <LearnSection />
        <GoalsSection onOpenCalculator={handleOpenCalculator} />
        <CalculatorsSection activeTab={calculatorTab} onChangeTab={setCalculatorTab} />
        <RemindersSection />
        <ContactSection />
      </main>

      <Footer onSelectSection={setActiveSection} />
      <Suspense fallback={null}>
        <ChatAssistant />
      </Suspense>
    </div>
  );
}
