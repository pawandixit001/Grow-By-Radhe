import {
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useState, type FormEvent, type MouseEvent } from 'react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { isValidIndianMobile, normalizeDigits } from '../utils/finance';

const CITIES = ['Kanpur, Uttar Pradesh'];

const SUBJECTS = [
  'General financial education question',
  'Understanding an existing LIC policy',
  'Mutual fund & SIP basics',
  'Request a local family awareness session',
];

const REGULATORY_ROWS = [
  { label: 'Platform Stage', value: 'Independent pre-licence educational initiative' },
  { label: 'LIC Agent Code', value: 'Not currently held' },
  { label: 'AMFI Mutual Fund ARN', value: 'Not currently held' },
  { label: 'SEBI Investment Adviser', value: 'Not registered (education only)' },
  { label: 'Licensing Progress', value: 'Preparing for official NISM & IC-38 exams' },
];

const CORE_PRINCIPLES = [
  {
    step: '01.',
    title: 'Plain Language First',
    body: 'Insurance terms, policy rules, and SIP basics explained clearly in Hindi, Bundelkhandi, and simple English.',
  },
  {
    step: '02.',
    title: 'No Sales Pressure',
    body: 'Currently educational-only — no product pitches, no hidden targets, and no claims of guaranteed returns.',
  },
  {
    step: '03.',
    title: 'Strict Privacy Respect',
    body: 'We collect only basic contact details and never ask for PAN, Aadhaar, OTPs, or bank account information.',
  },
];

interface SubmittedMessage {
  name: string;
  mobile: string;
  city: string;
  subject: string;
  message: string;
}

const WHATSAPP_NUMBER = '919569862667';

function buildWhatsAppUrl(data: {
  name: string;
  mobile: string;
  city: string;
  subject: string;
  message: string;
}): string {
  const lines = [
    'Namaste Radhe, I have an inquiry from Nivesh by Radhe.',
    `Name: ${data.name}`,
    `Mobile: ${data.mobile}`,
    `City: ${data.city}`,
    `Topic: ${data.subject}`,
  ];
  if (data.message.trim()) {
    lines.push(`Message: ${data.message.trim()}`);
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function ContactSection() {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('Kanpur, Uttar Pradesh');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedData, setSubmittedData] = useState<SubmittedMessage | null>(null);

  const liveWhatsAppUrl = buildWhatsAppUrl({
    name: name.trim(),
    mobile,
    city,
    subject,
    message,
  });

  const validateInquiry = (): SubmittedMessage | null => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter your full name before sending on WhatsApp.');
      return null;
    }
    if (!isValidIndianMobile(mobile)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return null;
    }
    setError('');
    return {
      name: trimmedName,
      mobile,
      city,
      subject,
      message: message.trim(),
    };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const valid = validateInquiry();
    if (!valid) return;
    setSubmittedData(valid);
  };

  const handleWhatsAppClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const valid = validateInquiry();
    if (!valid) {
      e.preventDefault();
      return;
    }
    setSubmittedData(valid);
  };

  const whatsAppHref = submittedData ? buildWhatsAppUrl(submittedData) : liveWhatsAppUrl;

  return (
    <section
      id="contact"
      className="scroll-mt-28 bg-light-surface-container-low dark:bg-dark-surface-container-low px-page-margin md:px-gutter-lg py-section"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-gutter-xl">
        {/* Heading */}
        <div className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
            About &amp; Local Contact · Kanpur, Uttar Pradesh
          </span>
          <h2 className="font-headline text-headline-md md:text-headline-lg text-light-primary dark:text-dark-primary text-balance">
            About Nivesh by Radhe
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Started in Kanpur, Uttar Pradesh to help families understand life insurance and long-term savings calmly — without pressure, jargon, or misleading promises.
          </p>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Column: Regulatory Transparency & Local Presence */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <article className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-1 pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                <div className="flex items-center gap-gutter-xs">
                  <ShieldCheck
                    className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary">
                    Full Disclosure
                  </span>
                </div>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  Regulatory Transparency &amp; Status
                </h3>
              </header>

              <p className="font-body text-[15px] leading-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                We believe financial trust begins with complete honesty. Below is our exact current status — no hidden affiliations or exaggerated claims.
              </p>

              <dl className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 border-t border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                {REGULATORY_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="py-gutter-xs flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-gutter-md"
                  >
                    <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                      {row.label}
                    </dt>
                    <dd className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface sm:text-right">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-start gap-2 font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <MapPin
                    className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Areas Covered:
                    </strong>{' '}
                    Kanpur, Uttar Pradesh
                  </span>
                </div>
                <div className="flex items-start gap-2 font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <Globe
                    className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Languages:
                    </strong>{' '}
                    Hindi · Bundelkhandi · Simple English
                  </span>
                </div>
                <div className="flex items-start gap-2 font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <Phone
                    className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Phone / WhatsApp:
                    </strong>{' '}
                    <a
                      href="tel:+919569862667"
                      className="font-mono tabular-nums text-light-primary dark:text-dark-primary hover:underline underline-offset-4"
                    >
                      +91 95698 62667
                    </a>
                  </span>
                </div>
              </div>

              <div className="pt-gutter-sm border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 flex flex-col gap-gutter-xs">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Verify Regulated Entities Independently
                </span>
                <div className="flex flex-wrap gap-x-gutter-md gap-y-1">
                  <a
                    href="https://licindia.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-[13px] text-light-primary dark:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    <span>licindia.in</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="https://www.amfiindia.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-[13px] text-light-primary dark:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    <span>amfiindia.com</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="https://www.sebi.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-[13px] text-light-primary dark:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    <span>sebi.gov.in</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          </div>

          {/* Right Column: Contact Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-6 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <header className="flex flex-col gap-1 pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                Direct Inquiry · Sent via WhatsApp
              </span>
              <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                Send a Message on WhatsApp
              </h3>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Your name, number, city, topic, and note open directly inside WhatsApp ready to send to Radhe.
              </p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (submittedData) setSubmittedData(null);
                  }}
                  placeholder="Enter your name"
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
                    value={mobile}
                    onChange={(e) => {
                      setMobile(normalizeDigits(e.target.value));
                      if (submittedData) setSubmittedData(null);
                    }}
                    placeholder="10-digit number"
                    inputMode="numeric"
                    className="w-full min-h-[44px] pl-9 pr-gutter-sm py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md font-mono text-light-on-surface dark:text-dark-on-surface placeholder:font-body placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/75 tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                  />
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Your City / Area
                </span>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                >
                  {CITIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Inquiry Topic
                </span>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                >
                  {SUBJECTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Short Message <span className="font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant">(Optional)</span>
              </span>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={400}
                placeholder="Write your question in English or Hinglish..."
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/75 focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary resize-y"
              />
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Please do not include PAN, Aadhaar, OTPs, or policy numbers.
              </span>
            </label>

            {error && (
              <div
                role="alert"
                className="p-gutter-sm rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm"
              >
                {error}
              </div>
            )}

            <div className="flex flex-col gap-gutter-xs">
              <a
                href={liveWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[46px] rounded-md bg-whatsapp hover:bg-whatsapp-hover text-on-whatsapp border border-[#09554C]/40 dark:border-white/15 shadow-sm hover:shadow font-label text-[15px] font-semibold tracking-[0.01em] transition-all duration-150 active:scale-[0.98] whitespace-nowrap"
              >
                <WhatsAppIcon className="w-[18px] h-[18px] shrink-0" />
                <span>Send Message on WhatsApp</span>
              </a>
              <p className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Opens WhatsApp with your details pre-filled. Tap Send inside WhatsApp to deliver your message.
              </p>
            </div>

            {submittedData && (
              <div
                role="status"
                className="p-gutter-md rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex flex-col gap-gutter-sm"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="font-body text-[14px] leading-[22px]">
                    WhatsApp message prepared for <strong>{submittedData.name}</strong> ({submittedData.city} · {submittedData.subject}). If WhatsApp did not open automatically, click below.
                  </span>
                </div>
                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-md bg-whatsapp hover:bg-whatsapp-hover text-on-whatsapp border border-[#09554C]/40 dark:border-white/15 shadow-sm hover:shadow font-label text-label-sm font-semibold tracking-[0.01em] transition-all duration-150 active:scale-[0.98] self-start"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>Open WhatsApp Again</span>
                </a>
              </div>
            )}
          </form>
        </div>

        {/* Core Principles Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-lg gap-gutter-lg">
          {CORE_PRINCIPLES.map((item) => (
            <div key={item.step} className="flex flex-col gap-1">
              <span className="font-mono text-label-sm font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                {item.step}
              </span>
              <h3 className="font-headline text-[17px] leading-[23px] font-bold text-light-on-surface dark:text-dark-on-surface">
                {item.title}
              </h3>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
