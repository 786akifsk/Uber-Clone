import React from 'react';
import { BellRing, CheckCircle2, Clock, Hash, User, XCircle, AlertTriangle } from 'lucide-react';

const STATUS_BADGE = {
  PENDING: {
    label: 'Pending Response',
    cls: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
    icon: Clock,
  },
  AWAITING_RESULT: {
    label: 'Assigning...',
    cls: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
    icon: Clock,
  },
  ACCEPTED: {
    label: 'Accepted',
    cls: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
    icon: CheckCircle2,
  },
  ALREADY_ASSIGNED: {
    label: 'Already Assigned',
    cls: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
    icon: AlertTriangle,
  },
  REJECTED: {
    label: 'Rejected',
    cls: 'border-zinc-500/30 bg-zinc-500/15 text-zinc-300',
    icon: XCircle,
  },
};

export function RideQueuePanel({ rides, onOpenRide }) {
  const pendingCount = rides.filter((r) => r.status === 'PENDING').length;

  return (
    <section className="rounded-2xl border border-white/10 bg-[#11151e] p-5 shadow-lg shadow-black/20">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
            <BellRing className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Incoming Ride Queue</h2>
            <p className="text-[11px] text-zinc-400">
              Live broadcasts from <span className="font-mono">/topic/rideRequest</span>
            </p>
          </div>
        </div>

        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
            pendingCount > 0
              ? 'border-amber-500/30 bg-amber-500/15 text-amber-300'
              : 'border-white/10 bg-white/5 text-zinc-400'
          }`}
        >
          {pendingCount} pending
        </span>
      </div>

      {rides.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#090b10]/50 px-6 py-10 text-center">
          <BellRing className="mb-2.5 h-6 w-6 text-zinc-600" />
          <p className="text-sm font-medium text-zinc-300">No ride requests yet</p>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Connect to the WebSocket and trigger a dispatch (from BookingService or the simulator card) to receive real-time ride alerts.
          </p>
        </div>
      ) : (
        <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {rides.map((ride) => {
            const meta = STATUS_BADGE[ride.status] || STATUS_BADGE.PENDING;
            const StatusIcon = meta.icon;

            return (
              <div
                key={ride.uid}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#090b10]/80 p-3.5 transition hover:border-white/15"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-white">
                      <Hash className="h-3.5 w-3.5 text-zinc-500" />
                      Booking {ride.bookingId}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-0.5 font-mono text-xs text-zinc-300">
                      <User className="h-3 w-3 text-zinc-400" />
                      Passenger {ride.passengerId}
                    </span>
                    {ride.driverId && (
                      <span className="font-mono text-xs text-zinc-400">
                        · Driver #{ride.driverId}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-400">
                    {ride.resultMessage
                      ? ride.resultMessage
                      : `Received at ${ride.receivedAt}`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${meta.cls}`}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {meta.label}
                  </span>

                  {(ride.status === 'PENDING' || ride.status === 'AWAITING_RESULT') && (
                    <button
                      type="button"
                      onClick={() => onOpenRide(ride.uid)}
                      className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
                    >
                      Respond
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
