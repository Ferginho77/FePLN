
import { motion } from "framer-motion";
import { Archive, FolderSearch } from "lucide-react";

export default function ArsipEmptyState({
  type = "project",
  title,
  description,
}) {
  const isDetail = type === "detail";
  const Icon = isDetail ? Archive : FolderSearch;

  return (
    <motion.div
      key={type}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center"
    >
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-[#0072BC]">
        <Icon size={23} />
      </span>

      <h3 className="text-sm font-bold text-slate-700">
        {title ||
          (isDetail
            ? "Pilih proyek terlebih dahulu"
            : "Proyek tidak ditemukan")}
      </h3>

      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
        {description ||
          (isDetail
            ? "Pilih proyek dari daftar untuk melihat ringkasan bidang pekerjaan."
            : "Tidak ada proyek yang sesuai dengan pencarian atau filter yang dipilih.")}
      </p>
    </motion.div>
  );
}
