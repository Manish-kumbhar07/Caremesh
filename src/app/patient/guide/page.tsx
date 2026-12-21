import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, PhoneCall, Send } from 'lucide-react';
import { GUIDE_DISCLAIMER } from '../../../lib/mockGuide';
import { api } from '../../../lib/api';
import { useStore } from '../../../lib/store';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  escalate?: boolean;
}

const QUICK_STARTS = ['Fever', 'Headache', 'Stomach pain'] as const;

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome',
    sender: 'ai',
    text: `Share how you're feeling in plain words. I can help you think through calm next steps or flag when you should seek urgent care.\n\n${GUIDE_DISCLAIMER}`,
    escalate: false,
  },
];

export default function GuidePage() {
  const { user } = useStore();

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isResponding, setIsResponding] = useState(false);

  const [showCallbackForm, setShowCallbackForm] = useState(false);
  const [callbackName, setCallbackName] = useState(() => (user && !user.isGuest ? user.name : ''));
  const [callbackPhone, setCallbackPhone] = useState(() => (user && !user.isGuest ? user.phone : ''));
  const [callbackIssue, setCallbackIssue] = useState('');
  const [callbackError, setCallbackError] = useState('');
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const endOfChatRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isResponding]);

  const handleQuickStart = (label: string) => {
    setInput(label);
    inputRef.current?.focus();
  };

  const handleSend = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isResponding) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsResponding(true);

    try {
      const reply = await api.askGuide(trimmed);
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: reply.message,
        escalate: reply.escalate,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text: `I couldn't respond right now. Please try again, or use Emergency SOS if this is urgent.\n\n${GUIDE_DISCLAIMER}`,
          escalate: false,
        },
      ]);
    } finally {
      setIsResponding(false);
    }
  };

  const handleCallbackSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setCallbackError('');

    const cleanName = callbackName.trim();
    const cleanPhone = callbackPhone.replace(/\D/g, '');
    const cleanIssue = callbackIssue.trim();

    if (!cleanName) {
      setCallbackError('Please enter your name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setCallbackError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!cleanIssue) {
      setCallbackError('Please briefly describe your concern.');
      return;
    }

    try {
      await api.createCallback({ name: cleanName, phone: cleanPhone, issue: cleanIssue });
      setCallbackSubmitted(true);
      setShowCallbackForm(false);
    } catch (err) {
      setCallbackError(err instanceof Error ? err.message : 'Unable to submit callback request.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            AI Health Guide
          </h1>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          Guidance only — not a diagnosis
        </span>
      </div>

      <section
        aria-label="Health guide conversation"
        className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
      >
        <div className="max-h-[460px] min-h-[300px] flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.map((message) => {
            if (message.sender === 'user') {
              return (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-900">
                    {message.text}
                  </div>
                </div>
              );
            }

            if (message.escalate) {
              return (
                <div key={message.id} className="flex justify-start">
                  <div
                    role="alert"
                    className="w-full max-w-[92%] rounded-2xl border border-red-300 bg-red-50 p-5"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-red-700"
                        aria-hidden="true"
                      />
                      <div>
                        <h2 className="font-display text-lg font-bold text-red-900">
                          This may be an emergency
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-red-900">
                          {message.text}
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/patient/sos"
                      className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-base font-semibold text-white transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
                    >
                      Go to Emergency SOS
                    </Link>
                  </div>
                </div>
              );
            }

            return (
              <div key={message.id} className="flex justify-start">
                <div className="max-w-[88%] whitespace-pre-line rounded-2xl rounded-bl-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-slate-900">
                  {message.text}
                </div>
              </div>
            );
          })}

          {isResponding && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-800">
                Thinking…
              </div>
            </div>
          )}

          <div ref={endOfChatRef} />
        </div>

        <div className="border-t border-slate-200 bg-slate-50/60 p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {QUICK_STARTS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleQuickStart(chip)}
                className="inline-flex min-h-[36px] cursor-pointer items-center rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-emerald-600 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2.5">
            <label htmlFor="guide-input" className="sr-only">
              Describe your symptoms
            </label>
            <input
              ref={inputRef}
              id="guide-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about mild symptoms…"
              className="block min-h-[46px] flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <button
              type="submit"
              disabled={!input.trim() || isResponding}
              className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Send
            </button>
          </form>
        </div>
      </section>

      <section
        aria-label="Talk to a doctor"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Talk to a doctor
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Need a human? Request a callback from a doctor.
            </p>
          </div>

          {!showCallbackForm && !callbackSubmitted && (
            <button
              type="button"
              onClick={() => setShowCallbackForm(true)}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-emerald-600 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 transition-colors duration-150 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Request callback
            </button>
          )}
        </div>

        {callbackSubmitted && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            Request received. A doctor will call you.
          </div>
        )}

        {showCallbackForm && !callbackSubmitted && (
          <form onSubmit={handleCallbackSubmit} noValidate className="mt-5 space-y-4 border-t border-slate-100 pt-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cb-name" className="block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  id="cb-name"
                  type="text"
                  value={callbackName}
                  onChange={(e) => {
                    setCallbackName(e.target.value);
                    if (callbackError) setCallbackError('');
                  }}
                  placeholder="Your full name"
                  className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label htmlFor="cb-phone" className="block text-sm font-medium text-slate-700">
                  Phone number
                </label>
                <input
                  id="cb-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={callbackPhone}
                  onChange={(e) => {
                    setCallbackPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                    if (callbackError) setCallbackError('');
                  }}
                  placeholder="9876543210"
                  className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-base tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cb-issue" className="block text-sm font-medium text-slate-700">
                Issue
              </label>
              <textarea
                id="cb-issue"
                rows={2}
                value={callbackIssue}
                onChange={(e) => {
                  setCallbackIssue(e.target.value);
                  if (callbackError) setCallbackError('');
                }}
                placeholder="Briefly share what you'd like to discuss"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            {callbackError && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {callbackError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                Submit request
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCallbackForm(false);
                  setCallbackError('');
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center px-3 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Always-available offline emergency stabilization reference */}
      <section
        aria-label="Offline emergency first-aid reference"
        className="rounded-2xl border border-[#CFC7B8] bg-[#FAF7F2] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Offline first-aid guide
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Works with zero internet if roads or ambulances are cut off.
            </p>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
            Cached locally
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              title: 'Unresponsive & not breathing',
              steps: 'Lay flat on a firm surface. Push hard and fast in the center of the chest (100–120/min, ~5 cm deep). Switch rescuers every 2 minutes.',
            },
            {
              title: 'Severe bleeding',
              steps: 'Press firmly with clean cloth directly on the wound. Do not remove soaked cloth — layer more on top. Keep injured limb raised if no fracture.',
            },
            {
              title: 'Burns',
              steps: 'Cool under clean running water for 15–20 minutes. Do not apply ice, butter, or toothpaste. Cover loosely with clean dry cloth.',
            },
            {
              title: 'Choking (conscious adult)',
              steps: 'Give 5 firm back blows between shoulder blades, then 5 upward abdominal thrusts just above the navel. Repeat until airway clears.',
            },
          ].map((card) => (
            <div key={card.title} className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{card.steps}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
