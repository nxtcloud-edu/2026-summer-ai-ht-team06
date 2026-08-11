import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DistrictRecommendation } from "../../types";

const DISTRICT_COORDINATES: Record<string, [number, number]> = {
  boram: [36.4788, 127.2891],
  naseong: [36.4862, 127.2618],
  dodam: [36.5165, 127.2615],
  saerom: [36.4855, 127.2515],
  jongchon: [36.5042, 127.2470],
  goun: [36.5180, 127.2420],
  areum: [36.5135, 127.2488],
  hansol: [36.4770, 127.2550],
  sodam: [36.4850, 127.2980],
  daepyeong: [36.4710, 127.2750],
  haemil: [36.5320, 127.2640],
  bangok: [36.4960, 127.3080],
  jiphyeon: [36.4880, 127.3200],
  dajeong: [36.4950, 127.2480],
  eojin: [36.5020, 127.2650],
};

const createCustomIcon = (rank: number, name: string, isSelected: boolean) => {
  const bgGrad = isSelected
    ? "linear-gradient(135deg, #0284c7, #2563eb)"
    : rank === 1
    ? "linear-gradient(135deg, #f59e0b, #d97706)"
    : "linear-gradient(135deg, #0f172a, #334155)";

  const html = `
    <div style="
      background: ${bgGrad};
      color: #ffffff;
      padding: 6px 12px;
      border-radius: 20px;
      font-family: 'Pretendard', sans-serif;
      font-weight: 800;
      font-size: 12px;
      white-space: nowrap;
      box-shadow: ${isSelected ? "0 8px 20px rgba(2, 132, 199, 0.4)" : "0 4px 12px rgba(0,0,0,0.15)"};
      border: ${isSelected ? "2px solid #ffffff" : "1.5px solid rgba(255,255,255,0.8)"};
      display: flex;
      align-items: center;
      gap: 5px;
      transform: ${isSelected ? "scale(1.15)" : "scale(1)"};
      transition: all 0.2s ease;
    ">
      <span style="background: rgba(255,255,255,0.25); padding: 1px 6px; border-radius: 10px; font-size: 10px;">#${rank}</span>
      <span>${name}</span>
    </div>
  `;

  return L.divIcon({
    html: html,
    className: "custom-leaflet-marker",
    iconSize: [110, 32],
    iconAnchor: [55, 16],
  });
};

interface MapControllerProps {
  focusCoords: [number, number] | null;
}

const MapController: React.FC<MapControllerProps> = ({ focusCoords }) => {
  const map = useMap();
  React.useEffect(() => {
    if (focusCoords) {
      map.flyTo(focusCoords, 14, { duration: 1.2 });
    }
  }, [focusCoords, map]);
  return null;
};

interface LifeFitMapProps {
  recommendations: DistrictRecommendation[];
  selectedDistrictId: string | null;
  onSelectDistrict: (districtId: string) => void;
}

export const LifeFitMap: React.FC<LifeFitMapProps> = ({
  recommendations,
  selectedDistrictId,
  onSelectDistrict,
}) => {
  const defaultCenter: [number, number] = [36.4950, 127.2700];

  const focusCoords = selectedDistrictId && DISTRICT_COORDINATES[selectedDistrictId]
    ? DISTRICT_COORDINATES[selectedDistrictId]
    : null;

  return (
    <div style={{ height: "420px", width: "100%", borderRadius: "14px", overflow: "hidden", position: "relative" }}>
      <MapContainer
        center={defaultCenter}
        zoom={12}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {recommendations.map((rec) => {
          const coords = DISTRICT_COORDINATES[rec.district_id];
          if (!coords) return null;
          const isSelected = selectedDistrictId === rec.district_id;

          return (
            <Marker
              key={rec.district_id}
              position={coords}
              icon={createCustomIcon(rec.rank, rec.name, isSelected)}
              eventHandlers={{
                click: () => onSelectDistrict(rec.district_id),
              }}
            >
              <Popup>
                <div style={{ fontFamily: "'Pretendard', sans-serif", padding: "4px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a" }}>
                    #{rec.rank} {rec.name} ({rec.match_score}% 매칭)
                  </div>
                  <div style={{ fontSize: "12px", color: "#475569", marginTop: "4px" }}>
                    {rec.one_sentence_summary}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        <MapController focusCoords={focusCoords || null} />
      </MapContainer>
    </div>
  );
};
