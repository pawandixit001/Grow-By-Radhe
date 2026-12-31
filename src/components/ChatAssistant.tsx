import {
  Globe,
  MessageSquareText,
  RotateCcw,
  Send,
  Square,
  X,
} from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  error?: boolean;
}

const STARTER_PROMPTS = [
  'Term plan vs. endowment policy?',
  'What happens if I miss an LIC premium?',
  'Explain mutual fund SIP in simple Hindi',
  'How much emergency fund should a family keep?',
];

const LANGUAGE_STORAGE_KEY = 'nivesh_chat_lang';

const CHAT_LANGUAGES: { value: string; label: string }[] = [
  { value: 'auto', label: 'Auto-detect (Any language)' },
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'हिन्दी (Hindi)' },
  { value: 'Hinglish', label: 'Hinglish' },
  { value: 'Bengali', label: 'বাংলা (Bengali)' },
  { value: 'Marathi', label: 'मराठी (Marathi)' },
  { value: 'Tamil', label: 'தமிழ் (Tamil)' },
  { value: 'Telugu', label: 'తెలుగు (Telugu)' },
  { value: 'Gujarati', label: 'ગુજરાતી (Gujarati)' },
  { value: 'Kannada', label: 'ಕನ್ನಡ (Kannada)' },
  { value: 'Malayalam', label: 'മലയാളം (Malayalam)' },
  { value: 'Punjabi', label: 'ਪੰਜਾਬੀ (Punjabi)' },
  { value: 'Urdu', label: 'اردو (Urdu)' },
  { value: 'Odia', label: 'ଓଡ଼ିଆ (Odia)' },
  { value: 'Assamese', label: 'অসমীয়া (Assamese)' },
  { value: 'Nepali', label: 'नेपाली (Nepali)' },
  { value: 'Spanish', label: 'Español (Spanish)' },
  { value: 'French', label: 'Français (French)' },
  { value: 'German', label: 'Deutsch (German)' },
  { value: 'Arabic', label: 'العربية (Arabic)' },
  { value: 'Portuguese', label: 'Português (Portuguese)' },
  { value: 'Russian', label: 'Русский (Russian)' },
  { value: 'Chinese', label: '中文 (Chinese)' },
  { value: 'Japanese', label: '日本語 (Japanese)' },
  { value: 'Korean', label: '한국어 (Korean)' },
];

function renderInlineBold(line: string, keyPrefix: string): ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${i}`} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={`${keyPrefix}-t-${i}`}>{part}</span>;
  });
}

function FormattedMessage({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div dir="auto" className="flex flex-col gap-2 text-[14px] leading-[22px] break-words">
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n').filter((l) => l.trim().length > 0);
        const isList = lines.length > 0 && lines.every((l) => /^\s*[-*•]\s+/.test(l));
        if (isList) {
          return (
            <ul key={`b-${bIdx}`} className="list-disc pl-4 flex flex-col gap-1">
              {lines.map((line, lIdx) => (
                <li key={`b-${bIdx}-l-${lIdx}`}>
                  {renderInlineBold(line.replace(/^\s*[-*•]\s+/, ''), `b-${bIdx}-l-${lIdx}`)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={`b-${bIdx}`} className="whitespace-pre-wrap">
            {lines.map((line, lIdx) => (
              <span key={`b-${bIdx}-p-${lIdx}`}>
                {lIdx > 0 && <br />}
                {renderInlineBold(line, `b-${bIdx}-p-${lIdx}`)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [language, setLanguage] = useState<string>(() => {
    try {
      return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'auto';
    } catch {
      return 'auto';
    }
  });
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const warmedRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      if (!warmedRef.current) {
        warmedRef.current = true;
        void fetch('/api/health', { method: 'GET', cache: 'no-store' }).catch(() => {
          // Ignore warm-up error; main chat request reports real errors
        });
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  useEffect(() => {
    const handleEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const stopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const handleClear = () => {
    stopStreaming();
    setMessages([]);
    setInput('');
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    const historyPayload = messages
      .filter((m) => !m.error && m.text.trim().length > 0)
      .slice(-4)
      .map((m) => ({ role: m.role, text: m.text.slice(0, 500) }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
    };

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          language,
          stream: false,
        }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('application/json')) {
        const data = await response.json().catch(() => null);
        if (response.ok && typeof data?.reply === 'string' && data.reply.trim()) {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, text: data.reply } : m)),
          );
          return;
        }
        const errorMessage =
          typeof data?.error === 'string' && data.error.trim()
            ? data.error
            : `Unable to connect to the assistant (HTTP ${response.status}). Please try again.`;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: errorMessage, error: true } : m)),
        );
        return;
      }

      if (!response.ok || !contentType.includes('text/event-stream')) {
        const errorMessage =
          response.status === 404
            ? 'Chat API route (/api/chat) was not found on this deployment. Check Vercel deployment logs and /api/health.'
            : contentType.includes('text/html')
              ? 'The /api/chat route returned HTML instead of the chat API. Make sure the latest vercel.json is deployed on Vercel.'
              : `Unable to connect to the assistant (HTTP ${response.status}). Please try again.`;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: errorMessage, error: true } : m)),
        );
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, text: 'Unable to read live response stream. Please try again.', error: true }
              : m,
          ),
        );
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let receivedAny = false;
      let receivedError = false;

      const processChunk = (chunk: string) => {
        for (const rawLine of chunk.split('\n')) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const payload = JSON.parse(jsonStr);
            if (payload.type === 'delta' && typeof payload.text === 'string' && payload.text) {
              receivedAny = true;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, text: m.text + payload.text } : m,
                ),
              );
            } else if (payload.type === 'error' && typeof payload.message === 'string') {
              receivedError = true;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, text: payload.message, error: true }
                    : m,
                ),
              );
            }
          } catch {
            // Skip malformed SSE line
          }
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const chunk of events) {
          processChunk(chunk);
        }
      }

      const tail = (buffer + decoder.decode().replace(/\r\n/g, '\n')).trim();
      if (tail) {
        processChunk(tail);
      }

      if (!receivedAny && !receivedError) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: 'No response was received from the assistant. Please try again or check /api/health.',
                  error: true,
                }
              : m,
          ),
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setMessages((prev) =>
          prev.filter((m) => !(m.id === assistantId && !m.text.trim())),
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: 'Network error while reaching the assistant. Please check your connection and try again.',
                  error: true,
                }
              : m,
          ),
        );
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const lastUserQuestion = [...messages].reverse().find((m) => m.role === 'user')?.text;
  const escalationUrl = `https://wa.me/919569862667?text=${encodeURIComponent(
    lastUserQuestion
      ? `Namaste Radhe, I had a question from the website assistant: ${lastUserQuestion}`
      : 'Namaste Radhe, I have a question about family savings and insurance.',
  )}`;

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open educational AI chat assistant"
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 right-4 md:right-6 z-40 inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[48px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-primary-container dark:border-dark-primary font-label text-label-sm font-semibold shadow-md transition-transform duration-state-change ease-state-change hover:scale-[1.02] whitespace-nowrap"
        >
          <MessageSquareText className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          <span>Ask Assistant</span>
        </button>
      )}

      {/* Real-Time Chat Window */}
      {isOpen && (
        <aside
          role="dialog"
          aria-label="Nivesh by Radhe educational assistant"
          className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-6 md:right-6 z-50 md:w-[400px] h-[min(560px,calc(100dvh-140px))] rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container shadow-xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <header className="px-gutter-md py-gutter-sm bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container border-b border-light-primary-container dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm shrink-0">
            <div className="min-w-0">
              <div className="font-headline text-[16px] leading-[22px] font-bold truncate">
                Nivesh by Radhe Assistant
              </div>
              <div className="font-label text-[12px] leading-[16px] text-light-on-primary-container dark:text-dark-on-surface-variant truncate">
                Educational Q&amp;A · Any Language
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear conversation"
                  title="Clear conversation"
                  className="p-2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded hover:bg-light-primary-container dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat assistant"
                className="p-2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded hover:bg-light-primary-container dark:hover:bg-dark-surface-container-high transition-colors"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Language Selector Bar */}
          <div className="px-gutter-md py-1.5 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container flex items-center justify-between gap-2 shrink-0">
            <label
              htmlFor="chat-language-select"
              className="inline-flex items-center gap-1.5 font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Reply language</span>
            </label>
            <select
              id="chat-language-select"
              value={language}
              onChange={(e) => {
                const next = e.target.value;
                setLanguage(next);
                try {
                  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
                } catch {
                  // Ignore storage quota / privacy mode errors
                }
              }}
              className="max-w-[195px] px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-background text-[12px] font-label text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
            >
              {CHAT_LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          {/* Messages Body */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-gutter-md flex flex-col gap-gutter-sm bg-light-surface-container-low dark:bg-dark-background"
          >
            {messages.length === 0 ? (
              <div className="flex flex-col gap-gutter-md my-auto">
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-[17px] leading-[23px] font-bold text-light-primary dark:text-dark-primary">
                    Namaste. How can I help?
                  </h3>
                  <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Ask any question about LIC policies, mutual fund SIPs, ETFs, goal planning, or Nivesh by Radhe in any language — replies match your language automatically or follow your selection above.
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Suggested questions
                  </span>
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="text-left px-gutter-sm py-2 min-h-[40px] rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-[13px] hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === 'user'
                      ? 'self-end max-w-[85%] rounded-lg px-gutter-sm py-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : msg.error
                        ? 'self-start max-w-[92%] rounded-lg px-gutter-sm py-2 bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-light-outline-variant dark:border-dark-outline-variant'
                        : 'self-start max-w-[92%] rounded-lg px-gutter-sm py-2 bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
                  }
                >
                  {msg.role === 'assistant' && !msg.text && isStreaming ? (
                    <span className="font-label text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Typing…
                    </span>
                  ) : (
                    <FormattedMessage text={msg.text} />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Input & Escalation Footer */}
          <form
            onSubmit={handleSubmit}
            className="p-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container flex flex-col gap-gutter-xs shrink-0"
          >
            <div className="flex items-end gap-gutter-xs">
              <textarea
                ref={inputRef}
                dir="auto"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={1500}
                placeholder="Ask a question in any language…"
                className="flex-1 min-h-[44px] max-h-24 px-gutter-sm py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/75 focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary resize-none"
              />
              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  aria-label="Stop response"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded bg-negative dark:bg-negative-dark text-white dark:text-dark-background transition-opacity hover:opacity-90 shrink-0"
                >
                  <Square className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send message"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary disabled:opacity-45 transition-opacity hover:opacity-90 shrink-0"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="truncate">Never share PAN, Aadhaar, or OTPs.</span>
              <a
                href={escalationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-whatsapp dark:text-[#4ADEB8] font-semibold hover:underline underline-offset-2 whitespace-nowrap shrink-0"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                <span>WhatsApp Radhe</span>
              </a>
            </div>
          </form>
        </aside>
      )}
    </>
  );
}
