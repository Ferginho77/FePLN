import { Folder } from "lucide-react";

import logoSUTT from "../../assets/logo/logo-sutt.svg";
import logoGI from "../../assets/logo/logo-gi.svg";
import logoPembangkit from "../../assets/logo/logo-pembangkit.svg";

// Satu sumber logo untuk seluruh tampilan proyek GARIS.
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

export default function ProjectLogo({
  jenis,
  className = "h-8 w-8",
  fallbackClassName = "text-slate-400",
}) {
  const key = String(jenis || "").toLowerCase().trim();
  const logo = LOGO_PROYEK[key];

  if (!logo) {
    return <Folder className={fallbackClassName} size={20} />;
  }

  return (
    <img
      src={logo}
      alt={`Logo ${LABEL_JENIS[key] || "Proyek"}`}
      className={`${className} object-contain`}
      draggable="false"
    />
  );
}
