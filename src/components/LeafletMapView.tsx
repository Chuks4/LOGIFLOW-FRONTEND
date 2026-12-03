"use client";

import {
  Map as LeafletMap,
  Marker,
  TileLayer,
  type DivIcon,
  type Icon,
  type LeafletMouseEvent,
  divIcon,
} from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { useEffect, useRef } from "react";
import { FaLocationDot } from "react-icons/fa6";

type LeafletMapViewProps = {
  className: string;
  latitude: number;
  longitude: number;
  zoom: number;
  attribution: string;
  showMarker?: boolean;
  markerIcon?: Icon | DivIcon;
  onSelect?: (latitude: number, longitude: number) => void;
};

// A bundled SVG avoids Leaflet's default marker image paths being unresolved by Next.js.
const defaultLocationIcon = divIcon({
  className: "",
  html: renderToStaticMarkup(
    <FaLocationDot color="#3c8625" aria-hidden="true" size={20} />,
  ),
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

export default function LeafletMapView({
  className,
  latitude,
  longitude,
  zoom,
  attribution,
  showMarker = false,
  markerIcon,
  onSelect,
}: LeafletMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onSelectRef = useRef(onSelect);
  const initialPosition = useRef<[number, number]>([latitude, longitude]);
  const initialZoom = useRef(zoom);
  const initialAttribution = useRef(attribution);
  onSelectRef.current = onSelect;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Keep creation and cleanup paired so Strict Mode remounts get a fresh map.
    const map = new LeafletMap(container, { scrollWheelZoom: true }).setView(
      initialPosition.current,
      initialZoom.current,
    );
    new TileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: initialAttribution.current,
    }).addTo(map);
    map.on("click", (event: LeafletMouseEvent) => {
      onSelectRef.current?.(event.latlng.lat, event.latlng.lng);
    });
    mapRef.current = map;

    return () => {
      if (mapRef.current === map) mapRef.current = null;
      markerRef.current = null;
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const position: [number, number] = [latitude, longitude];
    map.setView(position, zoom);
    if (!showMarker) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    if (markerRef.current) {
      markerRef.current.setLatLng(position);
      markerRef.current.setIcon(markerIcon ?? defaultLocationIcon);
    } else {
      markerRef.current = new Marker(position, {
        icon: markerIcon ?? defaultLocationIcon,
      }).addTo(map);
    }
  }, [latitude, longitude, markerIcon, showMarker, zoom]);

  return (
    <div
      aria-label="Interactive map"
      className={className}
      ref={containerRef}
    />
  );
}
