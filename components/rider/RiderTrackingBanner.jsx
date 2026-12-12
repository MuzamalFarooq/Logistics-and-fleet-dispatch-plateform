"use client";

import { MapPin, Pause, Play, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/shared/Button";

function formatTimestamp(isoString) {
  if (!isoString) {
    return "No recent ping";
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "No recent ping";
  }
  return parsed.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function RiderTrackingBanner({
  organizationId,
  initialState = "STOPPED",
  initialLocationAt = null,
}) {
  const [trackingState, setTrackingState] = useState(initialState || "STOPPED");
  const [lastUpdatedAt, setLastUpdatedAt] = useState(initialLocationAt);
  const [coords, setCoords] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const timerRef = useRef(null);

  const pushLocation = useCallback(
    async (targetState) => {
      if (!navigator?.geolocation) {
        setStatusMessage("Browser GPS is unavailable on this device. Update state only.");
        const res = await fetch("/api/rider/location", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            organizationId,
            state: targetState,
          }),
        });
        if (res.ok) {
          setTrackingState(targetState);
        }
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const payload = {
            organizationId,
            state: targetState,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracyMeters: position.coords.accuracy,
            speedMps: position.coords.speed ?? undefined,
            headingDeg: position.coords.heading ?? undefined,
          };

          setCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });

          try {
            const res = await fetch("/api/rider/location", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
              setStatusMessage(data.error || "Unable to update location.");
              return;
            }
            setTrackingState(targetState);
            setLastUpdatedAt(new Date().toISOString());
            setStatusMessage("");
          } catch {
            setStatusMessage("Network issue sending location ping.");
          }
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setStatusMessage("Location permission denied. Enable GPS in your browser to share live tracking.");
          } else {
            setStatusMessage("Unable to acquire GPS fix right now. Use manual Google Maps links if needed.");
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 },
      );
    },
    [organizationId],
  );

  const changeTrackingState = useCallback(
    async (nextState) => {
      setBusy(true);
      setStatusMessage("");
      try {
        if (nextState === "ACTIVE") {
          await pushLocation("ACTIVE");
        } else {
          const res = await fetch("/api/rider/location", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              organizationId,
              state: nextState,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            setStatusMessage(data.error || "Failed to update tracking mode.");
          } else {
            setTrackingState(nextState);
          }
        }
      } finally {
        setBusy(false);
      }
    },
    [organizationId, pushLocation],
  );

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (trackingState === "ACTIVE") {
      timerRef.current = setInterval(() => {
        pushLocation("ACTIVE");
      }, 20000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [trackingState, pushLocation]);

  return (
    <section
      aria-label="Live location sharing status"
      className="rider-tracking-banner"
      data-state={trackingState}
    >
      <div className="rider-tracking-banner__info">
        <MapPin size={17} aria-hidden="true" />
        <div>
          <strong>
            {trackingState === "ACTIVE"
              ? "Live location sharing active"
              : trackingState === "PAUSED"
                ? "Location sharing paused"
                : "Location sharing stopped"}
          </strong>
          <span className="admin-subtext">
            {coords
              ? `Last fix: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)} (${formatTimestamp(lastUpdatedAt)})`
              : `Last synced: ${formatTimestamp(lastUpdatedAt)} • Shared only with organization dispatchers`}
          </span>
          {statusMessage ? (
            <span className="rider-tracking-banner__warn" role="status">
              {statusMessage}
            </span>
          ) : null}
        </div>
      </div>

      <div className="rider-tracking-banner__actions">
        {trackingState !== "ACTIVE" ? (
          <Button
            disabled={busy}
            onClick={() => changeTrackingState("ACTIVE")}
            size="default"
            type="button"
            variant="secondary"
          >
            <Play size={14} aria-hidden="true" />
            <span>{trackingState === "PAUSED" ? "Resume sharing" : "Start sharing"}</span>
          </Button>
        ) : (
          <Button
            disabled={busy}
            onClick={() => changeTrackingState("PAUSED")}
            size="default"
            type="button"
            variant="secondary"
          >
            <Pause size={14} aria-hidden="true" />
            <span>Pause</span>
          </Button>
        )}

        {trackingState !== "STOPPED" ? (
          <Button
            disabled={busy}
            onClick={() => changeTrackingState("STOPPED")}
            size="default"
            type="button"
            variant="quiet"
          >
            <Square size={14} aria-hidden="true" />
            <span>Stop</span>
          </Button>
        ) : null}
      </div>
    </section>
  );
}
