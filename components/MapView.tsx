"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, TileLayer, ZoomControl, useMap } from "react-leaflet";
import type { Couturier } from "@/lib/types";

type Props = {
  couturiers: Couturier[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function icone(actif: boolean, numero: number) {
  return L.divIcon({
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    html: `<div class="lify-pin${actif ? " lify-pin--actif" : ""}">${numero}</div>`,
  });
}

function Ajuster({ couturiers, selectedId }: { couturiers: Couturier[]; selectedId: string | null }) {
  const map = useMap();
  useEffect(() => {
    if (couturiers.length === 0) return;
    const bounds = L.latLngBounds(couturiers.map((c) => [c.lat, c.lng] as [number, number]));
    // Marge haute plus grande : la barre de recherche flotte en haut de la carte.
    map.fitBounds(bounds, { paddingTopLeft: [40, 84], paddingBottomRight: [40, 48], maxZoom: 14 });
    // On ne recadre que quand la liste change, pas à chaque sélection.
  }, [couturiers, map]);
  useEffect(() => {
    const c = couturiers.find((x) => x.id === selectedId);
    if (c) map.panTo([c.lat, c.lng], { animate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, map]);
  return null;
}

export default function MapView({ couturiers, selectedId, onSelect }: Props) {
  const centre = useMemo<[number, number]>(
    () => (couturiers[0] ? [couturiers[0].lat, couturiers[0].lng] : [48.8566, 2.3522]),
    [couturiers],
  );
  return (
    <MapContainer center={centre} zoom={12} scrollWheelZoom zoomControl={false} className="h-full w-full">
      <ZoomControl position="bottomright" />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {couturiers.map((c, i) => (
        <Marker
          key={c.id}
          position={[c.lat, c.lng]}
          icon={icone(c.id === selectedId, i + 1)}
          eventHandlers={{ click: () => onSelect(c.id) }}
          keyboard
          title={c.nom}
        />
      ))}
      <Ajuster couturiers={couturiers} selectedId={selectedId} />
    </MapContainer>
  );
}
