import { Activity, AlertTriangle, CheckCircle2, Database, RefreshCw } from 'lucide-react';
import { useBackendHealth } from '../../hooks/useBackendHealth.js';
import Button from './Button.jsx';
import Card from './Card.jsx';

export default function BackendHealthPanel({ compact = false }) {
  const { status, data, error, refresh } = useBackendHealth();

  const dbConnected = Boolean(data?.database?.connected);

  return (
    <Card padding={compact ? 'p-5' : 'p-6'}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#18222D]">
              Backend &amp; Database Connection
            </h2>
          </div>
          <p className="text-sm text-[#475569]">
            Live verification against <span className="font-mono-tabular">GET /api/health</span>
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={refresh}
          disabled={status === 'loading'}
          aria-label="Re-check backend and database health"
        >
          <RefreshCw
            className={`w-4 h-4 ${status === 'loading' ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{status === 'loading' ? 'Checking...' : 'Check Health'}</span>
        </Button>
      </div>

      <div className="mt-5 pt-4 border-t border-[#E5E2DC]">
        {status === 'loading' ? (
          <div className="space-y-2.5 animate-pulse" aria-busy="true">
            <div className="h-4 w-48 bg-[#F1EFE9] rounded" />
            <div className="h-4 w-72 bg-[#F1EFE9] rounded" />
          </div>
        ) : null}

        {status === 'connected' && data ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>API Running — {data.service}</span>
              </span>
              <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1.5 ${
                  dbConnected ? 'text-[#0F766E]' : 'text-[#B45309]'
                }`}
              >
                <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {dbConnected ? 'PostgreSQL Connected' : 'PostgreSQL Disconnected'}
                </span>
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#64748B]">Health Status</dt>
                <dd className="mt-0.5 font-medium text-[#18222D] uppercase font-mono-tabular">
                  {data.status}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Uptime</dt>
                <dd className="mt-0.5 font-medium text-[#18222D] font-mono-tabular">
                  {data.uptimeSeconds}s
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Database Engine</dt>
                <dd className="mt-0.5 font-medium text-[#18222D]">
                  {data.database?.engine || 'PostgreSQL + Prisma'}
                </dd>
              </div>
            </dl>

            {!dbConnected && data.database?.error ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 text-sm text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-xl p-3.5"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Database Unavailable</p>
                  <p className="mt-0.5">{data.database.error}</p>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {status === 'error' ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-3.5"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Backend Unreachable</p>
              <p className="mt-0.5 text-[#7F1D1D]">{error}</p>
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  );
}
