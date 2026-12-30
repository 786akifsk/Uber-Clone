import React, { useMemo, useState } from 'react';
import { Terminal, Trash2 } from 'lucide-react';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'ride', label: 'Rides' },
  { id: 'ping', label: 'Ping' },
  { id: 'system', label: 'System' },
];

const DIRECTION_STYLE = {
  IN: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  OUT: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  HTTP: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  SYS: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
  ERR: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

const TONE_DOT = {
  success: 'bg-emerald-400',
  warning: 'bg-amber-400',
  error: 'bg-rose-400',
  neutral: 'bg-zinc-500',
};

export function ActivityStream({ events, onClear }) {
  const [filter, setFilter] = useState('all');
  const [showHeartbeats, setShowHeartbeats] = useState(false);

  const visibleEvents = useMemo(() => {
    return events.filter((evt) => {
      if (!showHeartbeats && evt.category === 'heartbeat') {
        return false;
      }
      if (filter === 'all') return true;
      return evt.category === filter;
    });
  }, [events, filter, showHeartbeats]);

  return (
    <section className="flex flex-col rounded-2xl border border-white/10 bg-[#11151e] p-5 shadow-lg shadow-black/20">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-500/15 text-zinc-300">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Live Socket Activity</h2>
            <p className="text-[11px] text-zinc-400">
              Real-time STOMP frames &amp; HTTP dispatch log
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-[#090b10] px-2.5 py-1 text-[11px] text-zinc-400 hover:text-zinc-200">
            <input
              type="checkbox"
              checked={showHeartbeats}
              onChange={(e) => setShowHeartbeats(e.target.checked)}
              className="accent-emerald-500"
            />
            Heartbeats
          </label>

          <div className="flex rounded-lg border border-white/10 bg-[#090b10] p-0.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                  filter === f.id
                    ? 'bg-white/10 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClear}
            title="Clear activity log"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:bg-white/[0.09]"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        </div>
      </div>

      <div className="max-h-[420px] min-h-[260px] space-y-2 overflow-y-auto rounded-xl border border-white/[0.07] bg-[#090b10] p-3">
        {visibleEvents.length === 0 ? (
          <div className="flex h-56 flex-col items-center justify-center text-center">
            <p className="font-mono text-xs text-zinc-500">Waiting for socket events...</p>
          </div>
        ) : (
          visibleEvents.map((evt) => (
            <div
              key={evt.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2.5 transition hover:bg-white/[0.04]"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    TONE_DOT[evt.tone] || TONE_DOT.neutral
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        DIRECTION_STYLE[evt.direction] || DIRECTION_STYLE.SYS
                      }`}
                    >
                      {evt.direction}
                    </span>
                    <span className="text-xs font-medium text-zinc-100">{evt.title}</span>
                  </div>
                  {evt.detail && (
                    <p className="mt-1 break-words font-mono text-[11px] text-zinc-400">
                      {evt.detail}
                    </p>
                  )}
                </div>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                {evt.timestamp}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
