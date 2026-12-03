"use client";

import LeafletMapView from "./LeafletMapView";
import styles from "./CoordinateMap.module.css";

type CoordinateMapProps = {
  latitude?: number;
  longitude?: number;
  onSelect: (latitude: number, longitude: number) => void;
};

export default function CoordinateMap({
  latitude,
  longitude,
  onSelect,
}: CoordinateMapProps) {
  return (
    <div className={styles.map}>
      <LeafletMapView
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        className={styles.container}
        latitude={latitude ?? 6.5244}
        longitude={longitude ?? 3.3792}
        onSelect={onSelect}
        showMarker={latitude !== undefined && longitude !== undefined}
        zoom={12}
      />
      <p>Click the map to select exact coordinates.</p>
    </div>
  );
}
