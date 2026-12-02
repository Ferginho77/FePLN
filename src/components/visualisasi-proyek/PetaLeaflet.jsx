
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
    color: "#0875D1",
    svg: `
      <svg viewBox="0 0 24 24" width="13" height="13"
        fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2 6 22M12 2l6 20"/>
        <path d="M8 15h8M9 10h6M7 19h10M5 7h14"/>
      </svg>
    `,
  },
  GI: {
    color: "#E59A24",
    svg: `
      <svg viewBox="0 0 24 24" width="13" height="13"
        fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 21V9l9-6 9 6v12"/>
        <path d="M8 21v-7h8v7M9 9h6"/>
      </svg>
    `,
  },
  Pembangkit: {
    color: "#16A36A",
    svg: `
      <svg viewBox="0 0 24 24" width="13" height="13"
        fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 21V9l6 4V8l6 4V4h6v17Z"/>
        <path d="M17 4V2h3v2M7 17h2m4 0h2m3 0h1"/>
      </svg>
    `,
  },
};

function createIcon(category) {
  const item = categoryStyles[category] || categoryStyles.SUTT;

  return L.divIcon({
    className: "garis-category-marker",
    html: `
      <div style="
        width:20px;
        height:20px;
        display:flex;
        align-items:center;
        justify-content:center;
        background:#FFFFFF;
        border:1.5px solid ${item.color};
        border-radius:6px;
        color:${item.color};
        box-shadow:0 1px 4px rgba(15,23,42,.28);
      ">
        ${item.svg}
      </div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -10],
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
        padding: [45, 45],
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

function FeatureLayer({ feature }) {
  if (feature.type === "Point") {
    const [longitude, latitude] = feature.coordinates;

    return (
      <Marker
        position={[latitude, longitude]}
        icon={createIcon(feature.category)}
      >
        <Popup>
          <strong>{feature.name || "Objek KMZ"}</strong>
          <br />
          <span>{feature.projectName}</span>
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
          color: "#0875D1",
          weight: 3,
          opacity: 0.95,
          lineCap: "round",
          lineJoin: "round",
        }}
      >
        <Popup>{feature.name || "Jalur SUTT"}</Popup>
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
          weight: 1.5,
          fillColor: "#8B5CF6",
          fillOpacity: 0.12,
        }}
      >
        <Popup>{feature.name || "Area / Tapak"}</Popup>
      </Polygon>
    );
  }

  return null;
}

export default function PetaLeaflet({
  features = [],
  onCoordinateSelect,
}) {
  return (
    <div className="visual-leaflet-container">
      <MapContainer
        center={[-6.9, 107.6]}
        zoom={7}
        scrollWheelZoom
        zoomControl
        className="visual-leaflet-map-instance"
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

        {features.map((feature, index) => (
          <FeatureLayer
            key={feature.id || `${feature.type}-${index}`}
            feature={feature}
          />
        ))}
      </MapContainer>
    </div>
  );
}
