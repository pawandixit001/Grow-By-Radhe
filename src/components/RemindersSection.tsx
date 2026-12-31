import {
  CalendarClock,
  CheckCircle2,
  Lock,
  Phone,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { isValidIndianMobile, normalizeDigits } from '../utils/finance';

type PaymentFrequency = 'Yearly' | 'Half-Yearly' | 'Quarterly' | 'Monthly';
type PreferredLanguage = 'Hindi' | 'Bundelkhandi' | 'Simple English';
type DiscussionMode = 'Phone Call' | 'WhatsApp Chat' | 'In-Person (Kanpur)';

interface SavedReminder {
  id: string;
  name: string;
  mobile: string;
  dueMonth: string;
  nickname?: string;
  frequency?: PaymentFrequency;
  createdAt: string;
}

interface BookingSummary {
  name: string;
  topic: string;
  language: PreferredLanguage;
  mode: DiscussionMode;
  timeWindow: string;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const FREQUENCIES: PaymentFrequency[] = ['Yearly', 'Half-Yearly', 'Quarterly', 'Monthly'];

const TOPICS = [
  'Understanding existing LIC policy',
  'Mutual fund & SIP basics',
  "Children's education planning",
  'Retirement savings awareness',
  'Emergency fund & family cover checklist',
];

const LANGUAGES: PreferredLanguage[] = ['Hindi', 'Bundelkhandi', 'Simple English'];
const MODES: DiscussionMode[] = ['Phone Call', 'WhatsApp Chat', 'In-Person (Kanpur)'];
const TIME_WINDOWS = [
  'Morning (9:00 AM – 12:00 PM)',
  'Afternoon (12:00 PM – 4:00 PM)',
  'Evening (5:00 PM – 8:00 PM)',
];

const STORAGE_KEY = 'nivesh-reminders';

function loadSavedReminders(): SavedReminder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getGracePeriodLabel(frequency?: PaymentFrequency): string {
  return frequency === 'Monthly' ? '15-day grace period' : '30-day grace period';
}

export function RemindersSection() {
  // Reminder form state
  const [remName, setRemName] = useState('');
  const [remMobile, setRemMobile] = useState('');
  const [remNickname, setRemNickname] = useState('');
  const [remMonth, setRemMonth] = useState('January');
  const [remFrequency, setRemFrequency] = useState<PaymentFrequency>('Yearly');
  const [remError, setRemError] = useState('');
  const [lastSavedReminder, setLastSavedReminder] = useState<SavedReminder | null>(null);
  const [savedReminders, setSavedReminders] = useState<SavedReminder[]>(loadSavedReminders);

  // Callback booking form state
  const [bookName, setBookName] = useState('');
  const [bookMobile, setBookMobile] = useState('');
  const [bookTopic, setBookTopic] = useState(TOPICS[0]);
  const [bookLanguage, setBookLanguage] = useState<PreferredLanguage>('Hindi');
  const [bookMode, setBookMode] = useState<DiscussionMode>('Phone Call');
  const [bookTime, setBookTime] = useState(TIME_WINDOWS[2]);
  const [bookError, setBookError] = useState('');
  const [bookingSummary, setBookingSummary] = useState<BookingSummary | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedReminders));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedReminders]);

  const handleReminderSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = remName.trim();
    if (!trimmedName) {
      setRemError('Please enter your name.');
      return;
    }
    if (!isValidIndianMobile(remMobile)) {
      setRemError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setRemError('');

    const newItem: SavedReminder = {
      id: `${Date.now()}`,
      name: trimmedName,
      mobile: remMobile,
      nickname: remNickname.trim() || undefined,
      dueMonth: remMonth,
      frequency: remFrequency,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    setSavedReminders((prev) => [newItem, ...prev]);
    setLastSavedReminder(newItem);
    setRemName('');
    setRemMobile('');
    setRemNickname('');
  };

  const handleRemoveReminder = (id: string) => {
    setSavedReminders((prev) => prev.filter((item) => item.id !== id));
    if (lastSavedReminder?.id === id) {
      setLastSavedReminder(null);
    }
  };

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = bookName.trim();
    if (!trimmedName) {
      setBookError('Please enter your name.');
      return;
    }
    if (!isValidIndianMobile(bookMobile)) {
      setBookError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setBookError('');
    setBookingSummary({
      name: trimmedName,
      topic: bookTopic,
      language: bookLanguage,
      mode: bookMode,
      timeWindow: bookTime,
    });
    setBookName('');
    setBookMobile('');
  };

  const reminderWhatsAppUrl = lastSavedReminder
    ? `https://wa.me/919569862667?text=${encodeURIComponent(
        `Namaste Radhe, please confirm my free policy premium reminder.\nName: ${lastSavedReminder.name}\nLabel: ${lastSavedReminder.nickname || 'Policy'}\nDue Month: ${lastSavedReminder.dueMonth}\nFrequency: ${lastSavedReminder.frequency || 'Yearly'}`,
      )}`
    : '';

  const bookingWhatsAppUrl = bookingSummary
    ? `https://wa.me/919569862667?text=${encodeURIComponent(
        `Namaste Radhe, I would like an educational discussion.\nName: ${bookingSummary.name}\nTopic: ${bookingSummary.topic}\nLanguage: ${bookingSummary.language}\nMode: ${bookingSummary.mode}\nTime: ${bookingSummary.timeWindow}`,
      )}`
    : '';

  return (
    <section
      id="reminders"
      className="scroll-mt-28 bg-light-surface dark:bg-dark-surface px-page-margin md:px-gutter-lg py-section border-b border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-gutter-xl">
        {/* Heading + Privacy Assurance Strip */}
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
              Free Policy Support · Hindi &amp; Bundelkhandi Calls
            </span>
            <h2 className="font-headline text-headline-md md:text-headline-lg text-light-primary dark:text-dark-primary text-balance">
              Premium Reminders &amp; Local Call Booking
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Never miss an insurance premium date again, or schedule a calm conversation to understand your existing policy without sales pressure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-light-outline-variant dark:border-dark-outline-variant py-gutter-md gap-gutter-md">
            <div className="flex items-start gap-gutter-sm">
              <CalendarClock
                className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  What We Ask
                </span>
                <span className="font-body text-[13px] leading-[19px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Only your name, 10-digit mobile number, and due month or topic.
                </span>
              </div>
            </div>

            <div className="flex items-start gap-gutter-sm">
              <Lock
                className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  What We Never Ask
                </span>
                <span className="font-body text-[13px] leading-[19px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No PAN, Aadhaar, OTPs, policy numbers, or bank account details.
                </span>
              </div>
            </div>

            <div className="flex items-start gap-gutter-sm">
              <ShieldCheck
                className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Where You Pay
                </span>
                <span className="font-body text-[13px] leading-[19px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Always directly on licindia.in, official insurer app, or branch.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Two Side-by-Side Forms */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-start">
          {/* Form 1: Policy Premium Reminder */}
          <div className="flex flex-col gap-gutter-md">
            <form
              onSubmit={handleReminderSubmit}
              noValidate
              className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
            >
              <header className="flex flex-col gap-1 pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary tabular-nums">
                  01. Free Reminder Service
                </span>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary text-balance">
                  Policy Premium Reminder
                </h3>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Save a local reminder on this device and optionally confirm via WhatsApp.
                </p>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Your Name
                  </span>
                  <input
                    type="text"
                    required
                    value={remName}
                    onChange={(e) => {
                      setRemName(e.target.value);
                      if (lastSavedReminder) setLastSavedReminder(null);
                    }}
                    placeholder="e.g. Suresh Verma"
                    className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/75 focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    WhatsApp / Mobile Number
                  </span>
                  <div className="relative flex items-center">
                    <Phone
                      className="w-[16px] h-[16px] absolute left-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="tel"
                      required
                      value={remMobile}
                      onChange={(e) => {
                        setRemMobile(normalizeDigits(e.target.value));
                        if (lastSavedReminder) setLastSavedReminder(null);
                      }}
                      placeholder="10-digit number"
                      inputMode="numeric"
                      className="w-full min-h-[44px] pl-9 pr-gutter-sm py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md font-mono text-light-on-surface dark:text-dark-on-surface placeholder:font-body placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/75 tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                    />
                  </div>
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Short Label <span className="font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant">(Optional — do not enter policy number)</span>
                </span>
                <input
                  type="text"
                  value={remNickname}
                  onChange={(e) => setRemNickname(e.target.value)}
                  placeholder="e.g. Father's LIC Endowment or Child Plan"
                  maxLength={50}
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/75 focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Policy Due Month
                  </span>
                  <select
                    value={remMonth}
                    onChange={(e) => setRemMonth(e.target.value)}
                    className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                  >
                    {MONTHS.map((month) => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Payment Frequency
                  </span>
                  <select
                    value={remFrequency}
                    onChange={(e) => setRemFrequency(e.target.value as PaymentFrequency)}
                    className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                  >
                    {FREQUENCIES.map((freq) => (
                      <option key={freq} value={freq}>
                        {freq}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Note: {remFrequency} policies typically receive a{' '}
                <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {getGracePeriodLabel(remFrequency)}
                </strong>{' '}
                after the due date.
              </div>

              {remError && (
                <div
                  role="alert"
                  className="p-gutter-sm rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm"
                >
                  {remError}
                </div>
              )}

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container dark:hover:opacity-90"
              >
                <span>Save Reminder Request</span>
              </button>

              {lastSavedReminder && (
                <div
                  role="status"
                  className="p-gutter-md rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="font-body text-[14px] leading-[22px]">
                      Saved for <strong>{lastSavedReminder.name}</strong> ({lastSavedReminder.dueMonth} · {lastSavedReminder.frequency || 'Yearly'}). Radhe can confirm this on WhatsApp whenever you are ready.
                    </span>
                  </div>
                  <a
                    href={reminderWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-md bg-whatsapp hover:bg-whatsapp-hover text-on-whatsapp border border-[#09554C]/40 dark:border-white/15 shadow-sm hover:shadow font-label text-label-sm font-semibold tracking-[0.01em] transition-all duration-150 active:scale-[0.98] self-start"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span>Confirm on WhatsApp</span>
                  </a>
                </div>
              )}
            </form>

            {/* Saved Reminders List (Device Local) */}
            {savedReminders.length > 0 && (
              <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
                <div className="px-gutter-md py-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary">
                    Saved on This Device ({savedReminders.length})
                  </span>
                  <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Stored locally
                  </span>
                </div>
                <ul className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 bg-light-surface dark:bg-dark-surface-container">
                  {savedReminders.map((item) => (
                    <li
                      key={item.id}
                      className="px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm"
                    >
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <div className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {item.nickname ? `${item.nickname} — ${item.name}` : item.name}
                        </div>
                        <div className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {item.dueMonth} · {item.frequency || 'Yearly'} · {getGracePeriodLabel(item.frequency)}
                        </div>
                        <div className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {item.mobile} · Noted {item.createdAt}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveReminder(item.id)}
                        aria-label={`Remove reminder for ${item.name}`}
                        className="p-gutter-xs min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-negative dark:hover:text-negative-dark transition-colors shrink-0"
                      >
                        <Trash2 className="w-[16px] h-[16px]" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Form 2: Appointment / Callback Booking */}
          <form
            onSubmit={handleBookingSubmit}
            noValidate
            className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <header className="flex flex-col gap-1 pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary tabular-nums">
                02. Unhurried Conversation
              </span>
              <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary text-balance">
                Book an Educational Discussion
              </h3>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Phone call, WhatsApp chat, or in-person meeting in Kanpur, Uttar Pradesh.
              </p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Your Name
                </span>
                <input
                  type="text"
                  required
                  value={bookName}
                  onChange={(e) => {
                    setBookName(e.target.value);
                    if (bookingSummary) setBookingSummary(null);
                  }}
                  placeholder="e.g. Anita Devi"
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/75 focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Mobile Number
                </span>
                <div className="relative flex items-center">
                  <Phone
                    className="w-[16px] h-[16px] absolute left-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="tel"
                    required
                    value={bookMobile}
                    onChange={(e) => {
                      setBookMobile(normalizeDigits(e.target.value));
                      if (bookingSummary) setBookingSummary(null);
                    }}
                    placeholder="10-digit number"
                    inputMode="numeric"
                    className="w-full min-h-[44px] pl-9 pr-gutter-sm py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md font-mono text-light-on-surface dark:text-dark-on-surface placeholder:font-body placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/75 tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                  />
                </div>
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Topic You Want to Understand
              </span>
              <select
                value={bookTopic}
                onChange={(e) => setBookTopic(e.target.value)}
                className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
              >
                {TOPICS.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Preferred Language
              </span>
              <div
                role="group"
                aria-label="Preferred language"
                className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
              >
                {LANGUAGES.map((lang) => {
                  const active = bookLanguage === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setBookLanguage(lang)}
                      className={
                        active
                          ? 'px-2 py-2 min-h-[38px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold transition-colors whitespace-nowrap'
                          : 'px-2 py-2 min-h-[38px] rounded bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap'
                      }
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Preferred Mode
                </span>
                <select
                  value={bookMode}
                  onChange={(e) => setBookMode(e.target.value as DiscussionMode)}
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                >
                  {MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Preferred Time Window
                </span>
                <select
                  value={bookTime}
                  onChange={(e) => setBookTime(e.target.value)}
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                >
                  {TIME_WINDOWS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {bookError && (
              <div
                role="alert"
                className="p-gutter-sm rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm"
              >
                {bookError}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container dark:hover:opacity-90"
            >
              <span>Request Callback</span>
            </button>

            {bookingSummary && (
              <div
                role="status"
                className="p-gutter-md rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex flex-col gap-gutter-sm"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="font-body text-[14px] leading-[22px]">
                    Thank you, <strong>{bookingSummary.name}</strong>. Your request for{' '}
                    <strong>{bookingSummary.topic}</strong> ({bookingSummary.language} · {bookingSummary.mode} · {bookingSummary.timeWindow}) is noted.
                  </div>
                </div>
                <a
                  href={bookingWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-md bg-whatsapp hover:bg-whatsapp-hover text-on-whatsapp border border-[#09554C]/40 dark:border-white/15 shadow-sm hover:shadow font-label text-label-sm font-semibold tracking-[0.01em] transition-all duration-150 active:scale-[0.98] self-start"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>Send Details on WhatsApp</span>
                </a>
              </div>
            )}
          </form>
        </div>

        {/* Calm Preparation Strip */}
        <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-lg flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary">
            Before your reminder or discussion
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <p className="flex gap-2">
              <span className="font-mono font-semibold text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                01.
              </span>
              <span>Check the due month and payment mode printed on your latest official receipt.</span>
            </p>
            <p className="flex gap-2">
              <span className="font-mono font-semibold text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                02.
              </span>
              <span>Note down questions about nominee updates, grace period, or paid-up rules.</span>
            </p>
            <p className="flex gap-2">
              <span className="font-mono font-semibold text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                03.
              </span>
              <span>Keep personal documents private — never share OTPs, Aadhaar, or bank details on calls.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
