import React, { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { ChannelDiagnosticsCard } from './components/ChannelDiagnosticsCard';
import { DispatchSimulatorCard } from './components/DispatchSimulatorCard';
import { RideQueuePanel } from './components/RideQueuePanel';
import { ActivityStream } from './components/ActivityStream';
import { RideRequestModal } from './components/RideRequestModal';
import { useUberSocket } from './hooks/useUberSocket';

const DRIVER_STORAGE_KEY = 'uber_dispatch_driver_id';

export default function App() {
  const [driverId, setDriverId] = useState(() => {
    try {
      return localStorage.getItem(DRIVER_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(DRIVER_STORAGE_KEY, driverId);
    } catch {
      // ignore storage failure
    }
  }, [driverId]);

  const {
    connectionState,
    serverHeartbeat,
    heartbeatCount,
    pingLatencyMs,
    lastPong,
    activeDriverTopic,
    events,
    rides,
    activeRide,
    pendingCount,
    connect,
    disconnect,
    sendPing,
    acceptRide,
    rejectRide,
    dispatchTestRide,
    openRideModal,
    dismissRideModal,
    clearEvents,
  } = useUberSocket(driverId);

  return (
    <div className="min-h-screen bg-[#090b10] text-zinc-100">
      <TopBar
        connectionState={connectionState}
        serverHeartbeat={serverHeartbeat}
        driverId={driverId}
        onDriverIdChange={setDriverId}
        onConnect={connect}
        onDisconnect={disconnect}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left control column */}
          <div className="space-y-6 lg:col-span-5">
            <DispatchSimulatorCard
              connectionState={connectionState}
              onDispatch={dispatchTestRide}
            />

            <ChannelDiagnosticsCard
              connectionState={connectionState}
              activeDriverTopic={activeDriverTopic}
              pingLatencyMs={pingLatencyMs}
              lastPong={lastPong}
              heartbeatCount={heartbeatCount}
              onSendPing={sendPing}
            />
          </div>

          {/* Right live feed column */}
          <div className="space-y-6 lg:col-span-7">
            <RideQueuePanel rides={rides} onOpenRide={openRideModal} />
            <ActivityStream events={events} onClear={clearEvents} />
          </div>
        </div>
      </main>

      <RideRequestModal
        ride={activeRide}
        pendingCount={pendingCount}
        defaultDriverId={driverId}
        onAccept={acceptRide}
        onReject={rejectRide}
        onDismiss={dismissRideModal}
      />
    </div>
  );
}
