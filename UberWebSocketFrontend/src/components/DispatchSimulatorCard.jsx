import React, { useState } from 'react';
import { Rocket, Sparkles } from 'lucide-react';

export function DispatchSimulatorCard({ connectionState, onDispatch }) {
  const [bookingId, setBookingId] = useState('101');
  const [passengerId, setPassengerId] = useState('1');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const isConnected = connectionState === 'connected';

  const handleRandomize = () => {
    setBookingId(String(Math.floor(100 + Math.random() * 900)));
    setPassengerId(String(Math.floor(1 + Math.random() * 25)));
    setFeedback(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setFeedback(null);
    const res = await onDispatch({ bookingId, passengerId });
    setSending(false);
    if (res.ok) {
      setFeedback({
        type: 'success',
        text: isConnected
          ? 'Broadcast sent! Incoming ride popup triggered.'
          : 'HTTP request succeeded, but WebSocket is disconnected so the popup was not received here.',
      });
    } else {
      setFeedback({ type: 'error', text: res.error });
    }
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-[#11151e] p-5 shadow-lg shadow-black/20">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
            <Rocket className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Simulate Ride Dispatch</h2>
            <p className="font-mono text-[11px] text-zinc-400">POST /api/socket/newride</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRandomize}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:bg-white/[0.09]"
        >
          <Sparkles className="h-3 w-3 text-amber-400" />
          Random IDs
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sim-booking-id" className="mb-1 block text-xs font-medium text-zinc-400">
              Booking ID
            </label>
            <input
              id="sim-booking-id"
              type="number"
              min="1"
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-2 font-mono text-sm text-white focus:border-amber-500/60 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sim-passenger-id" className="mb-1 block text-xs font-medium text-zinc-400">
              Passenger ID
            </label>
            <input
              id="sim-passenger-id"
              type="number"
              min="1"
              value={passengerId}
              onChange={(e) => setPassengerId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-2 font-mono text-sm text-white focus:border-amber-500/60 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={sending}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.99]"
        >
          <Rocket className="h-3.5 w-3.5" />
          {sending ? 'Dispatching...' : 'Trigger Incoming Ride Request'}
        </button>

        {feedback && (
          <p
            className={`rounded-lg border px-3 py-2 text-xs ${
              feedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </form>
    </section>
  );
}
