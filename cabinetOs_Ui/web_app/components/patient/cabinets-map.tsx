"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, CircleMarker, useMap } from "react-leaflet";
import { MapPin } from "lucide-react";
import "leaflet/dist/leaflet.css";
import type { CabinetHome } from "@/modules/home/schema/types";

const TEAL = "#0759c9";
const NAVY = "#173453";

function createPinIcon(color: string): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<svg width="30" height="42" viewBox="0 0 24 36" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 3px rgba(6,43,101,0.35));">
      <path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z" fill="${color}"/>
      <circle cx="12" cy="12" r="4.5" fill="#ffffff"/>
    </svg>`,
    iconSize: [30, 42],
    iconAnchor: [15, 42],
    popupAnchor: [0, -40],
  });
}

const defaultIcon = createPinIcon(TEAL);
const selectedIcon = createPinIcon(NAVY);

type MapControllerProps = {
  points: CabinetHome[];
  selectedId: string | null;
  markerRefs: React.RefObject<Map<string, L.Marker>>;
};

function MapController({ points, selectedId, markerRefs }: MapControllerProps) {
  const map = useMap();
  const hasFittedRef = useRef(false);

  useEffect(() => {
    if (hasFittedRef.current || points.length === 0) return;
    const bounds = L.latLngBounds(
      points.map((point) => [
        point.latitude as number,
        point.longitude as number,
      ]) as L.LatLngTuple[]
    );
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
    hasFittedRef.current = true;
  }, [map, points]);

  useEffect(() => {
    if (!selectedId) return;
    const target = points.find((point) => point.id === selectedId);
    if (!target || target.latitude === null || target.longitude === null) {
      return;
    }
    map.flyTo([target.latitude, target.longitude], 16, { duration: 1.1 });
    markerRefs.current.get(selectedId)?.openPopup();
  }, [map, points, selectedId, markerRefs]);

  return null;
}

function UserLocation({position}: {position: [number,number] | null}) {
 const map=useMap();
 useEffect(()=>{if(position)map.flyTo(position,12,{animate:!window.matchMedia("(prefers-reduced-motion: reduce)").matches});},[map,position]);
 return position?<CircleMarker center={position} radius={8} pathOptions={{color:"#ffffff",fillColor:"#2563eb",fillOpacity:1,weight:3}}><Popup>Votre position approximative</Popup></CircleMarker>:null;
}

export default function CabinetsMap({
  points,
  selectedId,
  detailBaseHref = "/espace-patient/cabinets",
  userPosition = null,
  allowScrollZoom = true,
}: {
  points: CabinetHome[];
  selectedId: string | null;
  detailBaseHref?: string;
  userPosition?: [number, number] | null;
  allowScrollZoom?: boolean;
}) {
  const markerRefs = useRef<Map<string, L.Marker>>(new Map());

  return (
    <div className="h-full w-full">
      <MapContainer
        center={[31.7917, -7.0926]}
        zoom={6}
        scrollWheelZoom={allowScrollZoom}
        className="h-full w-full"
        attributionControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController
          points={points}
          selectedId={selectedId}
          markerRefs={markerRefs}
        />
        <UserLocation position={userPosition}/>
        {points.map((cabinet) => (
          <Marker
            key={cabinet.id}
            title={cabinet.nom}
            alt={`Cabinet ${cabinet.nom}`}
            position={[cabinet.latitude as number, cabinet.longitude as number]}
            icon={cabinet.id === selectedId ? selectedIcon : defaultIcon}
            ref={(instance) => {
              if (instance) {
                markerRefs.current.set(cabinet.id, instance);
              } else {
                markerRefs.current.delete(cabinet.id);
              }
            }}
          >
            <Popup>
              <div className="min-w-44 space-y-1">
                <p className="text-sm font-bold text-[#173453]">
                  {cabinet.nom}
                </p>
                <p className="text-xs font-medium text-[#06449a]">
                  {cabinet.specialite}
                </p>
                {(cabinet.ville || cabinet.localisation) && (
                  <p className="text-xs text-slate-500">
                    {[cabinet.ville, cabinet.localisation]
                      .filter(Boolean)
                      .join(" — ")}
                  </p>
                )}
                <p className="text-xs text-slate-400">
                  GPS :{" "}
                  {Number(cabinet.latitude).toFixed(5)},{" "}
                  {Number(cabinet.longitude).toFixed(5)}
                </p>
                <Link
                  href={`${detailBaseHref}/${cabinet.id}`}
                  className="mt-1 block text-xs font-semibold text-[#0759c9] hover:text-[#06449a]"
                >
                  Voir les médecins →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {points.length === 0 && (
        <div className="pointer-events-none absolute inset-0 z-[300] flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-sm rounded-2xl border border-medos-line bg-white/95 px-6 py-8 text-center shadow-lg shadow-medos-navy/5 backdrop-blur-sm sm:px-10">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
              <MapPin className="h-6 w-6 text-medos-teal" />
            </span>
            <h3 className="mt-4 text-base font-bold text-medos-navy">
              Aucun cabinet n&apos;est encore localisé
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-medos-slate">
              Les cabinets avec une position géographique apparaîtront sur la
              carte.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
