import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CarFront,
  Check,
  CheckCircle2,
  Hash,
  Loader2,
  User,
  X,
} from 'lucide-react';

export function RideRequestModal({
  ride,
  pendingCount,
  defaultDriverId,
  onAccept,
  onReject,
  onDismiss,
}) {
  const [driverIdInput, setDriverIdInput] = useState(defaultDriverId || '');
  const [confirming, setConfirming] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [autoClosePaused, setAutoClosePaused] = useState(false);

  useEffect(() => {
    if (!ride) return;
    setDriverIdInput(ride.driverId || defaultDriverId || '');
    setConfirming(false);
    setErrorMsg('');
    setAutoClosePaused(false);
  }, [ride?.uid, defaultDriverId]);

  useEffect(() => {
    if (!ride) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ride, onDismiss]);

  useEffect(() => {
    if (!ride || autoClosePaused) return;
    if (ride.status === 'ACCEPTED' || ride.status === 'ALREADY_ASSIGNED') {
      const timer = setTimeout(() => {
        onDismiss();
      }, 3200);
      return () => clearTimeout(timer);
    }
  }, [ride?.status, ride?.uid, autoClosePaused, onDismiss]);

  if (!ride) return null;

  const isAwaiting = ride.status === 'AWAITING_RESULT';
  const isAccepted = ride.status === 'ACCEPTED';
  const isConflict = ride.status === 'ALREADY_ASSIGNED';
  const isResolved = isAccepted || isConflict;

  const validateDriverId = () => {
    const val = Number(driverIdInput);
    if (!driverIdInput || Number.isNaN(val) || val <= 0) {
      setErrorMsg('Please enter a valid numeric Driver ID before responding.');
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const handleAcceptStep = () => {
    if (!validateDriverId()) return;
    setConfirming(true);
  };

  const handleConfirmAccept = () => {
    const res = onAccept(ride.uid, driverIdInput);
    if (!res.ok) {
      setErrorMsg(res.error);
      setConfirming(false);
    }
  };

  const handleReject = () => {
    if (!validateDriverId()) return;
    const res = onReject(ride.uid, driverIdInput);
    if (!res.ok) {
      setErrorMsg(res.error);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ride-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="animate-modal-in relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#121722] shadow-2xl shadow-black/70">
        {/* Top accent bar */}
        <div
          className={`h-1.5 w-full ${
            isAccepted
              ? 'bg-emerald-400'
              : isConflict
              ? 'bg-rose-500'
              : 'bg-amber-400'
          }`}
        />

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                  isAccepted
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : isConflict
                    ? 'bg-rose-500/15 text-rose-400'
                    : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                <CarFront className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 id="ride-modal-title" className="text-base font-semibold text-white">
                    New Ride Request
                  </h2>
                  {pendingCount > 1 && (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      +{pendingCount - 1} more
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400">
                  Received at {ride.receivedAt} via /topic/rideRequest
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              title="Minimize to queue"
              className="cursor-pointer rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Ride Metrics */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-[#090b10] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                <Hash className="h-3.5 w-3.5 text-amber-400" />
                Booking ID
              </div>
              <p className="mt-1 font-mono text-xl font-bold text-white">
                #{ride.bookingId}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#090b10] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                <User className="h-3.5 w-3.5 text-sky-400" />
                Passenger ID
              </div>
              <p className="mt-1 font-mono text-xl font-bold text-white">
                #{ride.passengerId}
              </p>
            </div>
          </div>

          {/* Driver ID Input (editable while pending) */}
          {!isAwaiting && !isResolved && (
            <div className="mt-4">
              <label
                htmlFor="modal-driver-id"
                className="mb-1.5 block text-xs font-medium text-zinc-300"
              >
                Responding Driver ID
              </label>
              <input
                id="modal-driver-id"
                type="number"
                min="1"
                value={driverIdInput}
                disabled={confirming}
                onChange={(e) => {
                  setDriverIdInput(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Enter Driver ID (e.g. 1)"
                className="w-full rounded-xl border border-white/15 bg-[#090b10] px-3.5 py-2.5 font-mono text-sm text-white placeholder-zinc-500 transition focus:border-emerald-500 focus:outline-none disabled:opacity-60"
              />
            </div>
          )}

          {errorMsg && (
            <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
              {errorMsg}
            </p>
          )}

          {/* Action / Status States */}
          {!isAwaiting && !isResolved && !confirming && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleReject}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 active:scale-[0.98]"
              >
                <X className="h-4 w-4" />
                Reject
              </button>
              <button
                type="button"
                onClick={handleAcceptStep}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.98]"
              >
                <Check className="h-4 w-4" />
                Accept Ride
              </button>
            </div>
          )}

          {!isAwaiting && !isResolved && confirming && (
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                Confirm accepting <span className="font-mono font-semibold">Booking #{ride.bookingId}</span> as{' '}
                <span className="font-mono font-semibold">Driver #{driverIdInput}</span>?
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/10"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAccept}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400 active:scale-[0.98]"
                >
                  <Check className="h-4 w-4" />
                  Confirm Accept
                </button>
              </div>
            </div>
          )}

          {isAwaiting && (
            <div className="mt-5 flex items-center justify-center gap-3 rounded-2xl border border-sky-500/25 bg-sky-500/10 px-4 py-4 text-sm font-medium text-sky-200">
              <Loader2 className="h-4 w-4 animate-spin" />
              Waiting for BookingService confirmation...
            </div>
          )}

          {isResolved && (
            <div className="mt-5 space-y-3">
              <div
                className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${
                  isAccepted
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                }`}
              >
                {isAccepted ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                )}
                <div>
                  <p className="text-sm font-semibold">
                    {isAccepted ? 'Ride Assigned!' : 'Ride Unavailable'}
                  </p>
                  <p className="mt-0.5 text-xs opacity-90">{ride.resultMessage}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                {!autoClosePaused ? (
                  <button
                    type="button"
                    onClick={() => setAutoClosePaused(true)}
                    className="cursor-pointer text-zinc-400 underline-offset-2 hover:text-zinc-200 hover:underline"
                  >
                    Closing automatically... Keep open
                  </button>
                ) : (
                  <span className="text-zinc-500">Auto-close paused</span>
                )}
                <button
                  type="button"
                  onClick={onDismiss}
                  className="cursor-pointer rounded-lg bg-white px-3.5 py-1.5 font-semibold text-zinc-950 transition hover:bg-zinc-200"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
