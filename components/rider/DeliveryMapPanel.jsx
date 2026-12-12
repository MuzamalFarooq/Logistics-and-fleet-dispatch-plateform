"use client";

import { ExternalLink, LocateFixed, Navigation } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/ui/Card";

function haversineMeters(aLat, aLng, bLat, bLng) {
  if (
    !Number.isFinite(aLat) ||
    !Number.isFinite(aLng) ||
    !Number.isFinite(bLat) ||
    !Number.isFinite(bLng)
  ) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const r = 6371000;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const q =
    s1 * s1 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * s2 * s2;
  return Math.round(2 * r * Math.atan2(Math.sqrt(q), Math.sqrt(1 - q)));
}

function formatDistance(meters) {
  if (!Number.isFinite(meters) || meters <= 0) {
    return "Distance calculated when coordinates are set";
  }
  if (meters < 1000) {
    return `${meters} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

function googleMapsUrl({ originLat, originLng, destinationAddress, destinationLat, destinationLng }) {
  const dest =
    Number.isFinite(destinationLat) && Number.isFinite(destinationLng)
      ? `${destinationLat},${destinationLng}`
      : destinationAddress;

  const params = new URLSearchParams({
    api: "1",
    destination: dest,
    travelmode: "driving",
  });

  if (Number.isFinite(originLat) && Number.isFinite(originLng)) {
    params.set("origin", `${originLat},${originLng}`);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function DeliveryMapPanel({ shipment }) {
  const [riderFix, setRiderFix] = useState(null);
  const [geoError, setGeoError] = useState("");
  const [locating, setLocating] = useState(false);

  const hasPickupCoords =
    Number.isFinite(shipment.pickupLat) && Number.isFinite(shipment.pickupLng);
  const hasDeliveryCoords =
    Number.isFinite(shipment.deliveryLat) && Number.isFinite(shipment.deliveryLng);

  const pickupToDeliveryMeters = hasPickupCoords && hasDeliveryCoords
    ? haversineMeters(
        shipment.pickupLat,
        shipment.pickupLng,
        shipment.deliveryLat,
        shipment.deliveryLng,
      )
    : shipment.distanceMeters;

  const riderToPickupMeters =
    riderFix && hasPickupCoords
      ? haversineMeters(riderFix.lat, riderFix.lng, shipment.pickupLat, shipment.pickupLng)
      : null;

  const estimatedMinutes =
    Number.isFinite(pickupToDeliveryMeters) && pickupToDeliveryMeters > 0
      ? Math.max(3, Math.round((pickupToDeliveryMeters / 1000 / 32) * 60))
      : shipment.estimatedMinutes;

  function requestCurrentPosition() {
    if (!navigator?.geolocation) {
      setGeoError("Device GPS is not supported in this browser. Use the Google Maps links below.");
      return;
    }

    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRiderFix({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            "GPS permission was denied. Navigation links still open directions directly in Google Maps.",
          );
        } else {
          setGeoError("Location unavailable right now. Opening Google Maps provides turn-by-turn navigation.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const pickupNavHref = googleMapsUrl({
    originLat: riderFix?.lat,
    originLng: riderFix?.lng,
    destinationAddress: shipment.pickupAddress,
    destinationLat: shipment.pickupLat,
    destinationLng: shipment.pickupLng,
  });

  const deliveryNavHref = googleMapsUrl({
    originLat: riderFix?.lat ?? shipment.pickupLat,
    originLng: riderFix?.lng ?? shipment.pickupLng,
    destinationAddress: shipment.deliveryAddress,
    destinationLat: shipment.deliveryLat,
    destinationLng: shipment.deliveryLng,
  });

  return (
    <Card as="section" className="rider-map-card" title="Route & Navigation">
      <div className="rider-map-canvas" role="img" aria-label="Pickup to delivery route summary">
        <svg className="rider-route-svg" viewBox="0 0 360 110" aria-hidden="true">
          <line className="rider-route-svg__track" x1="48" x2="312" y1="55" y2="55" />
          {riderFix ? (
            <>
              <circle className="rider-route-svg__rider" cx="48" cy="55" r="7" />
              <circle className="rider-route-svg__pickup" cx="176" cy="55" r="8" />
              <circle className="rider-route-svg__delivery" cx="312" cy="55" r="8" />
            </>
          ) : (
            <>
              <circle className="rider-route-svg__pickup" cx="48" cy="55" r="8" />
              <circle className="rider-route-svg__delivery" cx="312" cy="55" r="8" />
            </>
          )}
        </svg>

        <div className="rider-route-stops">
          <div>
            <span className="rider-stop-label">Pickup</span>
            <strong>{shipment.pickupAddress}</strong>
            {hasPickupCoords ? (
              <span className="admin-subtext">
                {shipment.pickupLat.toFixed(4)}, {shipment.pickupLng.toFixed(4)}
              </span>
            ) : null}
          </div>
          <div>
            <span className="rider-stop-label">Delivery</span>
            <strong>{shipment.deliveryAddress}</strong>
            {hasDeliveryCoords ? (
              <span className="admin-subtext">
                {shipment.deliveryLat.toFixed(4)}, {shipment.deliveryLng.toFixed(4)}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="rider-route-metrics">
        <div>
          <span>Route distance</span>
          <strong>{formatDistance(pickupToDeliveryMeters)}</strong>
        </div>
        <div>
          <span>Estimated drive</span>
          <strong>{estimatedMinutes ? `~${estimatedMinutes} min` : "Based on traffic"}</strong>
        </div>
        {riderToPickupMeters !== null ? (
          <div>
            <span>To pickup</span>
            <strong>{formatDistance(riderToPickupMeters)}</strong>
          </div>
        ) : null}
      </div>

      {geoError ? (
        <p className="rider-inline-note" role="status">
          {geoError}
        </p>
      ) : null}

      <div className="rider-map-actions">
        <Button
          disabled={locating}
          onClick={requestCurrentPosition}
          type="button"
          variant="secondary"
        >
          <LocateFixed size={15} aria-hidden="true" />
          <span>{locating ? "Checking GPS..." : riderFix ? "Refresh my GPS" : "Use my current GPS"}</span>
        </Button>

        <a
          className="btn btn-secondary"
          href={pickupNavHref}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Navigation size={15} aria-hidden="true" />
          <span>Navigate to pickup</span>
          <ExternalLink size={13} aria-hidden="true" />
        </a>

        <a
          className="btn btn-primary"
          href={deliveryNavHref}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Navigation size={15} aria-hidden="true" />
          <span>Navigate to delivery</span>
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
    </Card>
  );
}
