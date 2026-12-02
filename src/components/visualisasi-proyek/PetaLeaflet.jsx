
import { useEffect } from "react";
import L from "leaflet";

import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Polygon,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

const categoryStyles = {
  SUTT: {
    color: "#2563EB",
    svg: `
      <svg viewBox="0 0 40 40" width="27" height="27"
        fill="none" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 4 L10 35 M20 4 L30 35"/>
        <path d="M13 25 H27 M15 17 H25 M12 31 H28"/>
        <path d="M8 35 H32 M9 17 H31 M12 10 H28"/>
      </svg>
    `,
  },
  GI: {
    color: "#E59A24",
    svg: `
      <svg viewBox="0 0 40 40" width="27" height="27"
        fill="none" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 34 V16 L20 7 L35 16 V34 Z"/>
        <path d="M12 34 V23 H28 V34 M16 16 H24 M20 16 V23"/>
      </svg>
    `,
  },
  Pembangkit: {
    color: "#16A36A",
    svg: `
      <svg viewBox="0 0 40 40" width="27" height="27"
        fill="none" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 34 V18 L14 23 V16 L23 22 V11 H35 V34 Z"/>
        <path d="M27 11 V5 H33 V11 M11 29 H15 M21 29 H25 M30 29 H33"/>
      </svg>
    `,
  },
};

function createIcon(category) {
  const item = categoryStyles[category] || categoryStyles.SUTT;

  return L.divIcon({
    className: "garis-map-marker",
    html: `
      <div style="
        width:38px;
        height:38px;
        display:flex;
        align-items:center;
        justify-content:center;
        background:#FFFFFF;
        border:2px solid ${item.color};
        border-radius:11px;
        color:${item.color};
        box-shadow:0 2px 9px rgba(15,23,42,.28);
      ">
        ${item.svg}
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -19],
  });
}

function MapBounds({ features }) {
  const map = useMap();

  useEffect(() => {
    const coordinates = [];

    features.forEach((feature) => {
      if (feature.type === "Point") {
        const [longitude, latitude] = feature.coordinates;
        coordinates.push([latitude, longitude]);
      }

      if (feature.type === "LineString") {
        feature.coordinates.forEach(([longitude, latitude]) => {
          coordinates.push([latitude, longitude]);
        });
      }

      if (feature.type === "Polygon") {
        feature.coordinates.flat().forEach(([longitude, latitude]) => {
          coordinates.push([latitude, longitude]);
        });
      }
    });

    if (coordinates.length === 1) {
      map.setView(coordinates[0], 16);
    } else if (coordinates.length > 1) {
      map.fitBounds(coordinates, {
        padding: [35, 35],
        maxZoom: 17,
      });
    }
  }, [features, map]);

  return null;
}

function MapClickHandler({ onCoordinateSelect }) {
  useMapEvents({
    click(event) {
      onCoordinateSelect?.({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });

  return null;
}

function FeatureLayer({ feature, onSelectFeature }) {
  const category = feature.category || "SUTT";

  if (feature.type === "Point") {
    const [longitude, latitude] = feature.coordinates;

    return (
      <Marker
        position={[latitude, longitude]}
        icon={createIcon(category)}
        eventHandlers={{
          click: () => onSelectFeature?.(feature),
        }}
      >
        <Popup>
          <strong>{feature.name}</strong>
          <br />
          {feature.projectName}
        </Popup>
      </Marker>
    );
  }

  if (feature.type === "LineString") {
    const positions = feature.coordinates.map(
      ([longitude, latitude]) => [latitude, longitude]
    );

    return (
      <Polyline
        positions={positions}
        pathOptions={{
          color: "#F97316",
          weight: 4,
          opacity: 0.9,
        }}
        eventHandlers={{
          click: () => onSelectFeature?.(feature),
        }}
      >
        <Popup>{feature.name}</Popup>
      </Polyline>
    );
  }

  if (feature.type === "Polygon") {
    const positions = feature.coordinates.map((ring) =>
      ring.map(([longitude, latitude]) => [latitude, longitude])
    );

    return (
      <Polygon
        positions={positions}
        pathOptions={{
          color: "#8B5CF6",
          weight: 2,
          fillColor: "#8B5CF6",
          fillOpacity: 0.16,
        }}
        eventHandlers={{
          click: () => onSelectFeature?.(feature),
        }}
      >
        <Popup>{feature.name}</Popup>
      </Polygon>
    );
  }

  return null;
}

export default function PetaLeaflet({
  features = [],
  onSelectFeature,
  onCoordinateSelect,
}) {
  return (
    <div className="relative h-[480px] min-h-[380px] w-full overflow-hidden rounded-xl md:h-[620px]">
      <MapContainer
        center={[-6.9, 107.6]}
        zoom={7}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />

        <TileLayer
          attribution="Labels &copy; Esri"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
        />

        <MapBounds features={features} />

        <MapClickHandler
          onCoordinateSelect={onCoordinateSelect}
        />

        {features.map((feature) => (
          <FeatureLayer
            key={feature.id}
            feature={feature}
            onSelectFeature={onSelectFeature}
          />
        ))}
      </MapContainer>
    </div>
  );
}
