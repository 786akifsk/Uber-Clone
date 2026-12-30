import { useCallback, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const MAX_EVENTS = 150;

function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], {
    hour12: true,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function makeId(prefix = 'evt') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useUberSocket(activeDriverId) {
  const clientRef = useRef(null);
  const rideResultSubRef = useRef(null);
  const pingSentAtRef = useRef(null);
  const manualDisconnectRef = useRef(false);
  const activeDriverIdRef = useRef(activeDriverId);
  const ridesRef = useRef([]);

  useEffect(() => {
    activeDriverIdRef.current = activeDriverId;
  }, [activeDriverId]);

  const [connectionState, setConnectionState] = useState('disconnected'); // 'disconnected' | 'connecting' | 'connected' | 'error'
  const [connectedAt, setConnectedAt] = useState(null);
  const [serverHeartbeat, setServerHeartbeat] = useState(null);
  const [heartbeatCount, setHeartbeatCount] = useState(0);
  const [pingLatencyMs, setPingLatencyMs] = useState(null);
  const [lastPong, setLastPong] = useState(null);
  const [activeDriverTopic, setActiveDriverTopic] = useState(null);

  const [events, setEvents] = useState([]);
  const [rides, setRides] = useState([]);
  const [activeModalUid, setActiveModalUid] = useState(null);

  useEffect(() => {
    ridesRef.current = rides;
  }, [rides]);

  const pushEvent = useCallback((entry) => {
    setEvents((prev) => [
      {
        id: makeId('evt'),
        timestamp: formatTime(),
        tone: 'neutral',
        ...entry,
      },
      ...prev.slice(0, MAX_EVENTS - 1),
    ]);
  }, []);

  const clearRideResultSub = useCallback(() => {
    if (rideResultSubRef.current) {
      try {
        rideResultSubRef.current.unsubscribe();
      } catch {
        // ignore if already disconnected
      }
      rideResultSubRef.current = null;
      setActiveDriverTopic(null);
    }
  }, []);

  const disconnect = useCallback(() => {
    manualDisconnectRef.current = true;
    clearRideResultSub();

    const client = clientRef.current;
    if (client) {
      clientRef.current = null;
      client.deactivate().catch(() => {});
    }

    setConnectionState('disconnected');
    setConnectedAt(null);
    pushEvent({
      category: 'system',
      direction: 'SYS',
      title: 'Disconnected from WebSocket',
      detail: 'STOMP session closed by user.',
      tone: 'neutral',
    });
  }, [clearRideResultSub, pushEvent]);

  const handleRideResult = useCallback(
    (uid, payload) => {
      const status = payload.status === 'ACCEPTED' ? 'ACCEPTED' : 'ALREADY_ASSIGNED';

      setRides((prev) =>
        prev.map((ride) =>
          ride.uid === uid
            ? {
                ...ride,
                status,
                resultMessage: payload.message,
                resolvedAt: formatTime(),
              }
            : ride
        )
      );

      pushEvent({
        category: 'ride',
        direction: 'IN',
        title:
          status === 'ACCEPTED'
            ? `Ride Accepted — Booking #${payload.bookingId}`
            : `Ride Already Assigned — Booking #${payload.bookingId}`,
        detail: payload.message || JSON.stringify(payload),
        tone: status === 'ACCEPTED' ? 'success' : 'error',
      });
    },
    [pushEvent]
  );

  const connect = useCallback(() => {
    if (clientRef.current && clientRef.current.active) {
      return;
    }

    manualDisconnectRef.current = false;
    setConnectionState('connecting');

    pushEvent({
      category: 'system',
      direction: 'SYS',
      title: 'Connecting to /ws (SockJS + STOMP)',
      detail: 'Opening WebSocket transport to UberSocketService...',
      tone: 'neutral',
    });

    const client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      reconnectDelay: 0,
      debug: () => {},
      onConnect: () => {
        setConnectionState('connected');
        setConnectedAt(new Date());

        pushEvent({
          category: 'system',
          direction: 'IN',
          title: 'Connected to WebSocket',
          detail: 'Subscribed to /topic/ping, /topic/rideRequest, and /topic/scheduled.',
          tone: 'success',
        });

        client.subscribe('/topic/ping', (message) => {
          let parsedData = message.body;
          try {
            const json = JSON.parse(message.body);
            parsedData = json.data ?? message.body;
          } catch {
            // keep raw body
          }

          let latency = null;
          if (pingSentAtRef.current !== null) {
            latency = Math.max(1, Math.round(performance.now() - pingSentAtRef.current));
            pingSentAtRef.current = null;
            setPingLatencyMs(latency);
          }

          setLastPong({
            text: String(parsedData),
            at: formatTime(),
            latency,
          });

          pushEvent({
            category: 'ping',
            direction: 'IN',
            title: `Ping Response: ${parsedData}`,
            detail: latency !== null ? `Round-trip latency: ${latency} ms` : 'Topic: /topic/ping',
            tone: 'success',
          });
        });

        client.subscribe('/topic/scheduled', (message) => {
          setServerHeartbeat(message.body);
          setHeartbeatCount((c) => c + 1);
          pushEvent({
            category: 'heartbeat',
            direction: 'IN',
            title: 'Server Heartbeat',
            detail: message.body,
            tone: 'neutral',
          });
        });

        client.subscribe('/topic/rideRequest', (message) => {
          let payload;
          try {
            payload = JSON.parse(message.body);
          } catch {
            pushEvent({
              category: 'ride',
              direction: 'IN',
              title: 'Malformed Ride Request',
              detail: message.body,
              tone: 'error',
            });
            return;
          }

          const uid = makeId('ride');
          const newRide = {
            uid,
            bookingId: payload.bookingId,
            passengerId: payload.passengerId,
            receivedAt: formatTime(),
            status: 'PENDING',
            driverId: activeDriverIdRef.current || '',
            resultMessage: '',
          };

          setRides((prev) => [newRide, ...prev]);
          setActiveModalUid((current) => current ?? uid);

          pushEvent({
            category: 'ride',
            direction: 'IN',
            title: `New Ride Request — Booking #${payload.bookingId}`,
            detail: `Passenger ID: ${payload.passengerId} (via /topic/rideRequest)`,
            tone: 'warning',
          });
        });
      },
      onStompError: (frame) => {
        setConnectionState('error');
        pushEvent({
          category: 'system',
          direction: 'ERR',
          title: 'STOMP Broker Error',
          detail: frame.headers?.message || frame.body || 'Broker reported an error.',
          tone: 'error',
        });
      },
      onWebSocketError: () => {
        setConnectionState('error');
        pushEvent({
          category: 'system',
          direction: 'ERR',
          title: 'WebSocket Connection Failed',
          detail: 'Ensure UberSocketService is running on port 8080 and reachable at /ws.',
          tone: 'error',
        });
      },
      onWebSocketClose: () => {
        clearRideResultSub();
        if (!manualDisconnectRef.current) {
          setConnectionState('disconnected');
          setConnectedAt(null);
          pushEvent({
            category: 'system',
            direction: 'SYS',
            title: 'WebSocket Connection Closed',
            detail: 'Transport closed unexpectedly.',
            tone: 'warning',
          });
        }
      },
    });

    clientRef.current = client;
    client.activate();
  }, [clearRideResultSub, pushEvent]);

  useEffect(() => {
    return () => {
      clearRideResultSub();
      if (clientRef.current) {
        clientRef.current.deactivate().catch(() => {});
      }
    };
  }, [clearRideResultSub]);

  const sendPing = useCallback(
    (text) => {
      const client = clientRef.current;
      if (!client || !client.connected) {
        return { ok: false, error: 'Connect to WebSocket first before sending a ping.' };
      }

      const trimmed = text.trim();
      if (!trimmed) {
        return { ok: false, error: 'Enter a ping payload message.' };
      }

      pingSentAtRef.current = performance.now();
      client.publish({
        destination: '/app/ping',
        body: JSON.stringify({ data: trimmed }),
      });

      pushEvent({
        category: 'ping',
        direction: 'OUT',
        title: `Sent Ping to /app/ping`,
        detail: JSON.stringify({ data: trimmed }),
        tone: 'neutral',
      });

      return { ok: true };
    },
    [pushEvent]
  );

  const acceptRide = useCallback(
    (uid, driverIdValue) => {
      const client = clientRef.current;
      if (!client || !client.connected) {
        return { ok: false, error: 'WebSocket is not connected.' };
      }

      const numericDriverId = Number(driverIdValue);
      if (!driverIdValue || Number.isNaN(numericDriverId) || numericDriverId <= 0) {
        return { ok: false, error: 'Please enter a valid numeric Driver ID.' };
      }

      const targetRide = rides.find((r) => r.uid === uid);
      if (!targetRide) {
        return { ok: false, error: 'Ride request is no longer active.' };
      }

      clearRideResultSub();

      const topic = `/topic/driver/${numericDriverId}/ride-result`;
      setActiveDriverTopic(topic);

      rideResultSubRef.current = client.subscribe(topic, (message) => {
        try {
          const result = JSON.parse(message.body);
          handleRideResult(uid, result);
        } catch {
          pushEvent({
            category: 'ride',
            direction: 'IN',
            title: 'Unexpected Ride Result',
            detail: message.body,
            tone: 'error',
          });
        }
      });

      setRides((prev) =>
        prev.map((ride) =>
          ride.uid === uid
            ? {
                ...ride,
                driverId: String(numericDriverId),
                status: 'AWAITING_RESULT',
              }
            : ride
        )
      );

      client.publish({
        destination: `/app/rideResponse/${numericDriverId}`,
        body: JSON.stringify({
          bookingId: targetRide.bookingId,
          response: 'ACCEPT',
        }),
      });

      pushEvent({
        category: 'ride',
        direction: 'OUT',
        title: `Driver #${numericDriverId} Accepting Booking #${targetRide.bookingId}`,
        detail: `Subscribed to ${topic} and sent ACCEPT to /app/rideResponse/${numericDriverId}`,
        tone: 'neutral',
      });

      return { ok: true };
    },
    [clearRideResultSub, handleRideResult, pushEvent, rides]
  );

  const rejectRide = useCallback(
    (uid, driverIdValue) => {
      const client = clientRef.current;
      if (!client || !client.connected) {
        return { ok: false, error: 'WebSocket is not connected.' };
      }

      const numericDriverId = Number(driverIdValue);
      if (!driverIdValue || Number.isNaN(numericDriverId) || numericDriverId <= 0) {
        return { ok: false, error: 'Please enter a valid numeric Driver ID.' };
      }

      const targetRide = rides.find((r) => r.uid === uid);
      if (!targetRide) {
        return { ok: false, error: 'Ride request not found.' };
      }

      client.publish({
        destination: `/app/rideResponse/${numericDriverId}`,
        body: JSON.stringify({
          bookingId: targetRide.bookingId,
          response: 'REJECT',
        }),
      });

      const nextPending = rides.find((r) => r.uid !== uid && r.status === 'PENDING');

      setRides((prev) =>
        prev.map((ride) =>
          ride.uid === uid
            ? {
                ...ride,
                driverId: String(numericDriverId),
                status: 'REJECTED',
                resultMessage: `Rejected by Driver #${numericDriverId}`,
                resolvedAt: formatTime(),
              }
            : ride
        )
      );

      setActiveModalUid(nextPending ? nextPending.uid : null);

      pushEvent({
        category: 'ride',
        direction: 'OUT',
        title: `Driver #${numericDriverId} Rejected Booking #${targetRide.bookingId}`,
        detail: `Sent REJECT to /app/rideResponse/${numericDriverId}`,
        tone: 'warning',
      });

      return { ok: true };
    },
    [pushEvent, rides]
  );

  const dispatchTestRide = useCallback(
    async ({ bookingId, passengerId }) => {
      const bId = Number(bookingId);
      const pId = Number(passengerId);

      if (!bookingId || Number.isNaN(bId) || bId <= 0) {
        return { ok: false, error: 'Enter a valid positive Booking ID.' };
      }
      if (!passengerId || Number.isNaN(pId) || pId <= 0) {
        return { ok: false, error: 'Enter a valid positive Passenger ID.' };
      }

      try {
        const res = await fetch('/api/socket/newride', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookingId: bId, passengerId: pId }),
        });

        const text = await res.text();
        if (!res.ok) {
          throw new Error(text || `HTTP ${res.status}`);
        }

        pushEvent({
          category: 'ride',
          direction: 'HTTP',
          title: `Dispatched Test Ride — Booking #${bId}`,
          detail: `POST /api/socket/newride → ${text}`,
          tone: 'success',
        });

        return { ok: true, message: text };
      } catch (err) {
        pushEvent({
          category: 'system',
          direction: 'ERR',
          title: 'Test Ride Dispatch Failed',
          detail: err.message || 'Could not reach POST /api/socket/newride',
          tone: 'error',
        });
        return { ok: false, error: err.message || 'Request failed' };
      }
    },
    [pushEvent]
  );

  const dismissRideModal = useCallback(() => {
    clearRideResultSub();
    setActiveModalUid((currentUid) => {
      const nextPending = ridesRef.current.find(
        (r) => r.uid !== currentUid && r.status === 'PENDING'
      );
      return nextPending ? nextPending.uid : null;
    });
  }, [clearRideResultSub]);

  const openRideModal = useCallback((uid) => {
    setActiveModalUid(uid);
  }, []);

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  const activeRide = rides.find((r) => r.uid === activeModalUid) || null;
  const pendingCount = rides.filter((r) => r.status === 'PENDING').length;

  return {
    connectionState,
    connectedAt,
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
  };
}
