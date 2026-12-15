
import { Folder } from "lucide-react";

import logoSUTT from "./logo-sutt.svg";
import logoGI from "./logo-gi.svg";
import logoPembangkit from "./logo-pembangkit.svg";

const LOGO_PROYEK = {
  sutt: logoSUTT,
  gi: logoGI,
  pembangkit: logoPembangkit,
};

const LABEL_JENIS = {
  sutt: "SUTT",
  gi: "GI",
  pembangkit: "Pembangkit",
};

const normalisasiJenis = (jenis) => {
  const value = String(jenis || "").toLowerCase().trim();

  if (
    value === "sutt" ||
    value.includes("saluran udara") ||
    value.includes("tegangan tinggi")
  ) {
    return "sutt";
  }

  if (value === "gi" || value.includes("gardu induk")) {
    return "gi";
  }

  if (value.includes("pembangkit")) {
    return "pembangkit";
  }

  return "";
};

export default function ProjectLogo({
  jenis,
  className = "h-8 w-8",
  fallbackClassName = "text-slate-400",
}) {
  const key = normalisasiJenis(jenis);
  const logo = LOGO_PROYEK[key];

  if (!logo) {
    return <Folder className={fallbackClassName} size={20} />;
  }

  return (
    <img
      src={logo}
      alt={`Logo ${LABEL_JENIS[key]}`}
      className={`${className} object-contain`}
      draggable="false"
    />
  );
}
