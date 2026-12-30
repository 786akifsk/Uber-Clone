import React, { useState } from 'react';
import { Activity, ArrowRight, CheckCircle2, Radio, Send } from 'lucide-react';

const PING_PRESETS = ['PING', 'DRIVER_ONLINE', 'HEALTH_CHECK'];

export function ChannelDiagnosticsCard({
  connectionState,
  activeDriverTopic,
  pingLatencyMs,
  lastPong,
  heartbeatCount,
  onSendPing,
}) {
  const [pingText, setPingText] = useState('PING');
  const [pingError, setPingError] = useState('');
  const isConnected = connectionState === 'connected';

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onSendPing(pingText);
    if (!res.ok) {
      setPingError(res.error);
    } else {
      setPingError('');
    }
  };

  const subscriptions = [
    { topic: '/topic/rideRequest', desc: 'Incoming passenger ride broadcasts', active: isConnected },
    { topic: '/topic/ping', desc: 'WebSocket health check responses', active: isConnected },
    { topic: '/topic/scheduled', desc: `Server 5s heartbeat (${heartbeatCount} ticks)`, active: isConnected },
    {
      topic: activeDriverTopic || '/topic/driver/{id}/ride-result',
      desc: 'Booking assignment confirmation',
      active: Boolean(activeDriverTopic),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Ping Diagnostics */}
      <section className="rounded-2xl border border-white/10 bg-[#11151e] p-5 shadow-lg shadow-black/20">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Ping Diagnostics</h2>
              <p className="font-mono text-[11px] text-zinc-400">POST STOMP → /app/ping</p>
            </div>
          </div>

          {pingLatencyMs !== null && (
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-300">
              RTT {pingLatencyMs} ms
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={pingText}
              onChange={(e) => {
                setPingText(e.target.value);
                if (pingError) setPingError('');
              }}
              placeholder="Enter ping payload..."
              className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-emerald-500/60 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200 active:scale-[0.98]"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-zinc-500">Presets:</span>
            {PING_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setPingText(preset)}
                className="cursor-pointer rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08]"
              >
                {preset}
              </button>
            ))}
          </div>

          {pingError && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {pingError}
            </p>
          )}

          {lastPong && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span className="font-mono font-medium">{lastPong.text}</span>
              </div>
              <span className="font-mono text-[11px] text-zinc-400">{lastPong.at}</span>
            </div>
          )}
        </form>
      </section>

      {/* Active Topic Subscriptions */}
      <section className="rounded-2xl border border-white/10 bg-[#11151e] p-5 shadow-lg shadow-black/20">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
            <Radio className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">STOMP Subscriptions</h2>
            <p className="text-[11px] text-zinc-400">Live channels managed on /ws</p>
          </div>
        </div>

        <ul className="space-y-2">
          {subscriptions.map((sub) => (
            <li
              key={sub.topic}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#090b10]/70 px-3 py-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <ArrowRight className="h-3 w-3 shrink-0 text-zinc-500" />
                  <span className="truncate font-mono text-xs font-medium text-zinc-200">
                    {sub.topic}
                  </span>
                </div>
                <p className="pl-4.5 text-[11px] text-zinc-500">{sub.desc}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  sub.active
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-white/5 text-zinc-500'
                }`}
              >
                {sub.active ? 'Live' : 'Idle'}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
