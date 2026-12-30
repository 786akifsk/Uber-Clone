import React from 'react';
import { CarFront, Radio, UserCheck, Wifi, WifiOff, Loader2 } from 'lucide-react';

export function TopBar({
  connectionState,
  serverHeartbeat,
  driverId,
  onDriverIdChange,
  onConnect,
  onDisconnect,
}) {
  const isConnected = connectionState === 'connected';
  const isConnecting = connectionState === 'connecting';
  const isError = connectionState === 'error';

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090b10]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-zinc-950 shadow-sm">
            <CarFront className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
                Uber Socket Dispatch
              </h1>
              <span className="hidden rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-400 sm:inline-block">
                STOMP /ws
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Real-time Driver Ride Request &amp; Booking Console
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Server Heartbeat from /topic/scheduled */}
          {isConnected && (
            <div
              title="Live broadcast from /topic/scheduled"
              className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 md:flex"
            >
              <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
              <span className="font-mono text-[11px] text-zinc-400">
                {serverHeartbeat ? serverHeartbeat.replace('Schedule time ', '') : 'Syncing heartbeat...'}
              </span>
            </div>
          )}

          {/* Active Driver ID */}
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#11151e] px-2.5 py-1.5 focus-within:border-emerald-500/60">
            <UserCheck className="h-4 w-4 text-zinc-400" />
            <label htmlFor="active-driver-id" className="text-xs font-medium text-zinc-400">
              Driver ID
            </label>
            <input
              id="active-driver-id"
              type="number"
              min="1"
              value={driverId}
              onChange={(e) => onDriverIdChange(e.target.value)}
              placeholder="e.g. 1"
              className="w-20 bg-transparent font-mono text-xs font-semibold text-white placeholder-zinc-600 focus:outline-none"
            />
          </div>

          {/* Connection Status Pill */}
          <div
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
              isConnected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : isConnecting
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                : isError
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                : 'border-white/10 bg-white/5 text-zinc-400'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected
                  ? 'animate-pulse bg-emerald-400'
                  : isConnecting
                  ? 'animate-ping bg-amber-400'
                  : isError
                  ? 'bg-rose-400'
                  : 'bg-zinc-500'
              }`}
            />
            {isConnected
              ? 'Connected'
              : isConnecting
              ? 'Connecting...'
              : isError
              ? 'Connection Error'
              : 'Disconnected'}
          </div>

          {/* Connect / Disconnect Action */}
          {isConnected ? (
            <button
              type="button"
              onClick={onDisconnect}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 active:scale-[0.98]"
            >
              <WifiOff className="h-3.5 w-3.5" />
              Disconnect
            </button>
          ) : (
            <button
              type="button"
              disabled={isConnecting}
              onClick={onConnect}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]"
            >
              {isConnecting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Wifi className="h-3.5 w-3.5" />
              )}
              {isConnecting ? 'Connecting' : 'Connect Socket'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
