import { Link } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';

export default function GovernmentIntegrationPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafb] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-lg font-bold tracking-tight text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 rounded-sm"
          >
            <HeartPulse className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            CareMesh
          </Link>
          <Link
            to="/"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Back
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
          Government Integration Specification
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Integration spec placeholder.
        </p>
      </main>
    </div>
  );
}
