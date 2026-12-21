import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageSquare, RefreshCw, Send } from 'lucide-react';
import { api, type ApiSmsMessage } from '../../lib/api';

const QUICK_MESSAGES = [
  'chest pain age 65 oxygen 88 MG Road',
  'road accident heavy bleeding Silk Board',
  'mild fever since yesterday Koramangala',
  'STATUS CASE-1039',
  'HELP',
] as const;

export default function SmsSimulatorPage() {
  const [phone, setPhone] = useState('9876543210');
  const [location, setLocation] = useState('MG Road Metro Station, Bengaluru');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ApiSmsMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [lastCaseId, setLastCaseId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const loadMessages = useCallback(async (targetPhone: string) => {
    try {
      const data = await api.getSmsMessages(targetPhone.replace(/\D/g, '') || undefined);
      setMessages(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load SMS inbox.');
    }
  }, []);

  useEffect(() => {
    void loadMessages(phone);
    const interval = window.setInterval(() => {
      void loadMessages(phone);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [phone, loadMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const handleSend = async (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isSending) return;
    setIsSending(true);
    setError('');
    try {
      const res = await api.sendSms({
        phone: phone.replace(/\D/g, '') || '9876543210',
        body: text,
        location: location.trim() || 'Bengaluru Central',
      });
      setMessages((prev) => [...prev, res.inbound, res.outbound]);
      if (res.sos?.caseId) setLastCaseId(res.sos.caseId);
      setDraft('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send SMS.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E9] text-[#252627]">
      <header className="sticky top-0 z-40 border-b border-[#D2CBBC] bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-[#52504A] hover:text-[#252627]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Home
            </Link>
            <span className="text-[#CFC7B8]">|</span>
            <span className="font-serif text-lg font-bold tracking-tight text-[#252627]">
              CareMesh SMS Gateway
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link to="/hospital" className="text-emerald-800 underline underline-offset-4 hover:text-emerald-900">
              Hospital Dashboard
            </Link>
            <Link to="/coordinator" className="text-slate-700 underline underline-offset-4 hover:text-slate-900">
              Coordinator Map
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-4xl flex-1 grid-cols-1 gap-6 px-4 py-8 sm:px-6 md:grid-cols-12">
        {/* Controls */}
        <section className="space-y-4 md:col-span-5">
          <div className="rounded-2xl border border-[#CFC7B8] bg-[#FAF7F2] p-5">
            <div className="flex items-center gap-2 text-emerald-800">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
              <h1 className="font-serif text-2xl font-bold text-[#252627]">
                SMS Simulator
              </h1>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#52504A]">
              Works when mobile data is down. Every SMS hits <code className="rounded bg-[#EAE5DB] px-1 py-0.5 text-xs">POST /api/sms</code>, runs AI triage + smart facility matching, persists in SQLite, and appears live on the Hospital Dashboard.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="sms-phone" className="block text-xs font-semibold text-slate-700">
                  Sender phone
                </label>
                <input
                  id="sms-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="mt-1 block min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="sms-location" className="block text-xs font-semibold text-slate-700">
                  Cell-tower / landmark fallback
                </label>
                <input
                  id="sms-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 block min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#CFC7B8] bg-[#FAF7F2] p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#6E685C]">
              Quick demo SMS
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_MESSAGES.map((msg) => (
                <button
                  key={msg}
                  type="button"
                  onClick={() => setDraft(msg)}
                  className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-800"
                >
                  {msg}
                </button>
              ))}
            </div>
            {lastCaseId && (
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                Latest SMS case created:{' '}
                <strong className="font-mono">{lastCaseId}</strong>. Check{' '}
                <Link to="/hospital" className="font-semibold underline">
                  Hospital Dashboard
                </Link>{' '}
                to accept it and see the SMS reply arrive automatically.
              </div>
            )}
          </div>
        </section>

        {/* Phone Thread */}
        <section className="flex flex-col overflow-hidden rounded-3xl border border-slate-300 bg-white shadow-md md:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-3.5 text-white">
            <div>
              <p className="font-mono text-xs font-bold tracking-wider text-emerald-400">
                SHORTCODE · 56161
              </p>
              <p className="text-sm font-semibold">CareMesh Emergency SMS</p>
            </div>
            <button
              type="button"
              onClick={() => void loadMessages(phone)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium hover:bg-white/20"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 min-h-[340px] max-h-[460px]">
            {messages.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                No messages for {phone} yet. Send a distress text or tap a quick demo message.
              </p>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.direction === 'in' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      m.direction === 'in'
                        ? 'rounded-br-sm bg-emerald-600 text-white'
                        : 'rounded-bl-sm border border-slate-200 bg-white text-slate-900 shadow-xs'
                    }`}
                  >
                    <p>{m.body}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        m.direction === 'in' ? 'text-emerald-100' : 'text-slate-400'
                      }`}
                    >
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {m.caseId ? ` · ${m.caseId}` : ''}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>

          {error && (
            <p role="alert" className="border-t border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-200 bg-white p-3">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type SMS (e.g. chest pain age 65 oxygen 88)"
              className="block min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isSending}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-400"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {isSending ? 'Sending…' : 'Send'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
