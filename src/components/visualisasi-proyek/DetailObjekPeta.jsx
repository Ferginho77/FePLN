
import {
  MapPin,
  Route,
  Pentagon,
  X,
} from "lucide-react";

function getCoordinateText(feature) {
  if (!feature?.coordinates) return "-";

  if (feature.type === "Point") {
    return feature.coordinates
      .slice(0, 2)
      .map((value) => Number(value).toFixed(6))
      .join(", ");
  }

  if (feature.type === "LineString") {
    return `${feature.coordinates.length} titik koordinat`;
  }

  if (feature.type === "Polygon") {
    return `${feature.coordinates.length} ring area`;
  }

  return "-";
}

export default function DetailObjekPeta({
  feature,
  onClose,
}) {
  if (!feature) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-bold text-slate-800">
          Detail Objek
        </h3>

        <div className="py-7 text-center">
          <MapPin
            className="mx-auto mb-2 text-slate-300"
            size={25}
          />

          <p className="text-xs text-slate-500">
            Pilih objek pada peta untuk melihat detailnya.
          </p>
        </div>
      </section>
    );
  }

  const typeInfo = {
    Point: {
      label: "Titik Koordinat",
      Icon: MapPin,
    },
    LineString: {
      label: "Jalur / Garis",
      Icon: Route,
    },
    Polygon: {
      label: "Area / Tapak",
      Icon: Pentagon,
    },
  };

  const info = typeInfo[feature.type] || typeInfo.Point;
  const Icon = info.Icon;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800">
          Detail Objek
        </h3>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail objek"
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mb-4 rounded-lg bg-blue-50 p-3">
        <div className="mb-2 flex items-center gap-2 text-blue-700">
          <Icon size={17} />

          <span className="text-[11px] font-semibold">
            {info.label}
          </span>
        </div>

        <p className="break-words text-base font-bold text-slate-800">
          {feature.name || "Objek tanpa nama"}
        </p>
      </div>

      <div className="space-y-3 text-xs">
        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
          <span className="text-slate-500">Proyek</span>

          <span className="max-w-[65%] text-right font-semibold text-slate-700">
            {feature.projectName || "-"}
          </span>
        </div>

        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
          <span className="text-slate-500">Kategori</span>

          <span className="font-semibold text-slate-700">
            {feature.category || "-"}
          </span>
        </div>

        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
          <span className="text-slate-500">Jenis Geometri</span>

          <span className="font-semibold text-slate-700">
            {feature.type}
          </span>
        </div>

        <div>
          <p className="mb-1 text-slate-500">Informasi Koordinat</p>

          <p className="rounded-md bg-slate-50 p-2 font-mono text-[10px] text-slate-700">
            {getCoordinateText(feature)}
          </p>
        </div>

        {feature.description && (
          <div>
            <p className="mb-1 text-slate-500">Deskripsi KMZ</p>

            <p className="whitespace-pre-wrap break-words rounded-md bg-slate-50 p-2 text-[11px] text-slate-700">
              {feature.description}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
