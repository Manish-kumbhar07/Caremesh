import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  FileSpreadsheet,
  HeartPulse,
  PhoneCall,
  Server,
  ShieldCheck,
  Webhook,
} from 'lucide-react';

interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PATCH';
  path: string;
  summary: string;
  auth: string;
  samplePayload: string;
}

const API_ENDPOINTS: ApiEndpoint[] = [
  {
    method: 'POST',
    path: '/v1/cases/sos',
    summary: 'Create an incoming SOS case with triage score, consent flag, and location.',
    auth: 'Bearer token / Mutual TLS',
    samplePayload: `{
  "caseId": "CASE-1042",
  "triageLevel": "RED",
  "triageScore": 92,
  "reasons": ["Low oxygen (88%)", "Chest pain"],
  "location": { "lat": 12.9756, "lng": 77.6066 },
  "consentGranted": true
}`,
  },
  {
    method: 'PATCH',
    path: '/v1/cases/{caseId}/ambulance',
    summary: 'Update ambulance assignment, ETA, handoff token, and dispatch milestone.',
    auth: 'Facility API key',
    samplePayload: `{
  "caseId": "CASE-1042",
  "hospitalId": "FAC-01",
  "caseStatus": "accepted",
  "ambulanceNumber": "Ambulance 108",
  "etaMinutes": 9,
  "token": "HND-4821",
  "ambulanceStatus": "picked_up"
}`,
  },
  {
    method: 'GET',
    path: '/v1/facilities/capacity',
    summary: 'Fetch real-time staffed beds, blood units, oxygen cylinders, and ventilators.',
    auth: 'Coordinator role key',
    samplePayload: `{
  "region": "Bengaluru Urban",
  "updatedAt": "2026-12-20T09:42:00+05:30",
  "facilities": [
    {
      "facilityId": "FAC-01",
      "name": "City Hospital",
      "staffedBeds": 14,
      "oxygenCylinders": 32,
      "ventilators": 8,
      "acceptingPatients": true
    }
  ]
}`,
  },
  {
    method: 'POST',
    path: '/v1/transfers/approve',
    summary: 'Approve inter-facility redistribution of oxygen, ventilators, or PPE stock.',
    auth: 'District coordinator key',
    samplePayload: `{
  "transferId": "TR-001",
  "supply": "oxygenCylinders",
  "quantity": 20,
  "fromFacilityId": "FAC-03",
  "toFacilityId": "FAC-06",
  "approvedBy": "coord-blr-01"
}`,
  },
];

const COMPATIBILITY_MATRIX = [
  {
    system: '108 / 112 CAD Dispatch',
    protocol: 'Webhook + JSON REST',
    status: 'Supported',
    note: 'Maps handoff tokens and ETA updates straight to active EMS dispatches.',
  },
  {
    system: 'State Health Dashboards',
    protocol: 'OpenAPI 3.1 + CSV Export',
    status: 'Supported',
    note: 'Daily or hourly capacity snapshots with zero proprietary lock-in.',
  },
  {
    system: 'Hospital Desk / HMIS',
    protocol: 'Browser Portal + REST',
    status: 'Supported',
    note: 'Zero-install acceptance queue for ER triage desks and ward nurses.',
  },
  {
    system: 'SMS & IVR Gateways',
    protocol: 'HTTP Callback / SMPP',
    status: 'Pilot ready',
    note: 'Fallback emergency alerts and family notifications on low bandwidth.',
  },
] as const;

const DEPLOYMENT_METRICS = [
  { label: 'Hosting model', value: 'Self-hosted / GovCloud', detail: 'Docker & Kubernetes manifests' },
  { label: 'Data format', value: 'JSON & CSV', detail: 'OpenAPI 3.1 schema included' },
  { label: 'Target SLA', value: '99.9%', detail: 'Multi-zone failover ready' },
  { label: 'Audit retention', value: '365 days', detail: 'Immutable handoff logs' },
] as const;

const METHOD_BADGES: Record<ApiEndpoint['method'], string> = {
  GET: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  POST: 'border-[#CFC7B8] bg-[#EAE5DB] text-[#252627]',
  PATCH: 'border-amber-300 bg-amber-50 text-amber-800',
};

export default function GovernmentIntegrationPage() {
  const [selectedEndpointIdx, setSelectedEndpointIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeEndpoint = API_ENDPOINTS[selectedEndpointIdx];

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(activeEndpoint.samplePayload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E9] text-[#252627]">
      <header className="sticky top-0 z-40 border-b border-[#CFC7B8] bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-serif text-xl font-bold tracking-tight text-[#252627] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 rounded-sm"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-700 text-white">
              <HeartPulse className="h-4 w-4" aria-hidden="true" />
            </span>
            CareMesh
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/coordinator"
              className="hidden text-sm font-medium text-[#52504A] transition-colors hover:text-[#252627] sm:inline"
            >
              Open Coordinator Map
            </Link>
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#D2CBBC] bg-white px-3 py-1.5 text-sm font-medium text-[#252627] transition-colors hover:bg-[#EAE5DB]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Intro */}
        <section className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-700">
            Open integration specification · Sample reference
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-[-0.02em] text-[#252627] sm:text-4xl">
            Government &amp; Public Health Integration Spec
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#52504A]">
            Lightweight REST endpoints, webhook payloads, and CSV export contracts designed to plug into existing district control rooms, 108/112 dispatch desks, and hospital portals with zero vendor lock-in.
          </p>
        </section>

        {/* Deployment metrics strip */}
        <section
          aria-label="Deployment specifications"
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {DEPLOYMENT_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-[#D2CBBC] bg-[#FAF7F2] p-5"
            >
              <p className="text-xs font-medium text-[#52504A]">{metric.label}</p>
              <p className="mt-2 font-serif text-xl font-bold text-[#252627]">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-[#6E685C]">{metric.detail}</p>
            </div>
          ))}
        </section>

        {/* Core Architecture Pillars */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <article className="rounded-xl border border-[#D2CBBC] bg-[#FAF7F2] p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <Webhook className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-serif text-lg font-bold text-[#252627]">
              Event-driven handoffs
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#52504A]">
              Real-time webhooks fire when a hospital accepts a case, assigns an ambulance, or logs patient arrival at the ER desk.
            </p>
          </article>

          <article className="rounded-xl border border-[#D2CBBC] bg-[#FAF7F2] p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <PhoneCall className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-serif text-lg font-bold text-[#252627]">
              Low-bandwidth &amp; SMS fallback
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#52504A]">
              Payload sizes stay under 2 KB so SOS dispatch and family confirmation texts complete reliably on congested cellular networks.
            </p>
          </article>

          <article className="rounded-xl border border-[#D2CBBC] bg-[#FAF7F2] p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-serif text-lg font-bold text-[#252627]">
              Consent-scoped sharing
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#52504A]">
              Personal health profiles attach only when explicitly consented, or omit cleanly in anonymous guest emergency dispatch.
            </p>
          </article>
        </section>

        {/* Interactive API Reference */}
        <section className="overflow-hidden rounded-2xl border border-[#D2CBBC] bg-[#FAF7F2]">
          <div className="border-b border-[#D2CBBC] px-6 py-5">
            <h2 className="font-serif text-2xl font-bold text-[#252627]">
              Sample API contracts
            </h2>
            <p className="mt-1 text-sm text-[#52504A]">
              Select an endpoint below to inspect its sample JSON payload.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="divide-y divide-[#E3DDD0] border-b border-[#D2CBBC] lg:col-span-5 lg:border-b-0 lg:border-r">
              {API_ENDPOINTS.map((endpoint, idx) => {
                const active = idx === selectedEndpointIdx;
                return (
                  <button
                    key={endpoint.path}
                    type="button"
                    onClick={() => {
                      setSelectedEndpointIdx(idx);
                      setCopied(false);
                    }}
                    className={`w-full cursor-pointer px-5 py-4 text-left transition-colors ${
                      active ? 'bg-[#EAE5DB]' : 'hover:bg-[#F5F1E9]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 font-mono text-[11px] font-bold ${METHOD_BADGES[endpoint.method]}`}
                      >
                        {endpoint.method}
                      </span>
                      <span className="truncate font-mono text-xs font-semibold text-[#252627]">
                        {endpoint.path}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52504A]">
                      {endpoint.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="bg-[#252627] p-6 text-[#FAF7F2] lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-emerald-300">
                    {activeEndpoint.method} {activeEndpoint.path}
                  </p>
                  <p className="mt-1 text-xs text-[#D2CBBC]">
                    Auth: {activeEndpoint.auth}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyPayload}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#3E3E3B] bg-[#313233] px-3 py-1.5 text-xs font-medium text-[#FAF7F2] transition-colors hover:border-emerald-500"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy JSON
                    </>
                  )}
                </button>
              </div>

              <pre className="mt-4 overflow-x-auto rounded-lg border border-[#3E3E3B] bg-[#1C1D1E] p-4 font-mono text-xs leading-relaxed text-[#E7E2D7]">
                {activeEndpoint.samplePayload}
              </pre>
            </div>
          </div>
        </section>

        {/* System compatibility table */}
        <section className="overflow-hidden rounded-2xl border border-[#D2CBBC] bg-[#FAF7F2]">
          <div className="border-b border-[#D2CBBC] px-6 py-5">
            <h2 className="font-serif text-2xl font-bold text-[#252627]">
              System compatibility matrix
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E3DDD0] text-left text-sm">
              <thead className="bg-[#EAE5DB] text-xs font-semibold uppercase tracking-wide text-[#52504A]">
                <tr>
                  <th className="px-6 py-3.5">System</th>
                  <th className="px-6 py-3.5">Protocol</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Integration note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3DDD0]">
                {COMPATIBILITY_MATRIX.map((row) => (
                  <tr key={row.system}>
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-[#252627]">
                      {row.system}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-[#52504A]">
                      {row.protocol}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          row.status === 'Supported'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-amber-300 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#52504A]">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#CFC7B8] bg-[#EAE5DB] p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="flex items-center gap-2 text-emerald-800">
              <Server className="h-4.5 w-4.5" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                Ready to inspect live sample data
              </span>
            </div>
            <h2 className="mt-1.5 font-serif text-xl font-bold text-[#252627]">
              Explore the regional coordinator dashboard
            </h2>
            <p className="mt-1 text-sm text-[#52504A]">
              View the live map, supply redistribution panel, and one-click CSV export.
            </p>
          </div>
          <Link
            to="/coordinator"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Open Coordinator Map
          </Link>
        </section>
      </main>
    </div>
  );
}
