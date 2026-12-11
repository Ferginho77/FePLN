import { useEffect, useMemo, useState } from "react";
import { X, Save, Search, Check } from "lucide-react";

const BIDANG = [
  { id: "perizinan", nama: "Perizinan" },
  { id: "pengadaan", nama: "Pengadaan Tanah" },
  { id: "row", nama: "Kompensasi ROW" },
  { id: "sertifikasi", nama: "Sertifikasi" },
];

const PERIODE = [
  { id: "semester-1", nama: "Semester 1 (Januari–Juni)" },
  { id: "semester-2", nama: "Semester 2 (Juli–Desember)" },
  { id: "tahunan", nama: "Tahunan (Januari–Desember)" },
];

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition focus:border-[#216A9A] focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200";

const labelClass =
  "mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300";

const getProjectId = (project) =>
  String(project?.ProyekId ?? project?.projectId ?? project?.id ?? "");

const getProjectName = (project) =>
  String(project?.NamaProyek ?? project?.name ?? project?.nama ?? "Proyek tanpa nama");

const getProjectType = (project) =>
  String(project?.Jenis ?? project?.projectType ?? project?.jenis ?? "");

export default function FormKPI({
  mode = "create",
  kpi = null,
  projects = [],
  onClose,
  onSave,
}) {
  const tahunSekarang = new Date().getFullYear();
  const [nama, setNama] = useState(kpi?.nama || kpi?.namaKPI || "");
  const [bidang, setBidang] = useState(kpi?.bidang || "");
  const [periode, setPeriode] = useState(kpi?.periode || "tahunan");
  const [tahun, setTahun] = useState(String(kpi?.tahun || tahunSekarang));
  const [projectIds, setProjectIds] = useState(
    Array.isArray(kpi?.projectIds) ? kpi.projectIds.map(String) : [],
  );
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNama(kpi?.nama || kpi?.namaKPI || "");
    setBidang(kpi?.bidang || "");
    setPeriode(kpi?.periode || "tahunan");
    setTahun(String(kpi?.tahun || tahunSekarang));
    setProjectIds(Array.isArray(kpi?.projectIds) ? kpi.projectIds.map(String) : []);
  }, [kpi, tahunSekarang]);

  const daftarProyek = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (Array.isArray(projects) ? projects : [])
      .filter((project) => getProjectId(project))
      .filter((project) => {
        if (!q) return true;
        return `${getProjectName(project)} ${getProjectType(project)}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => getProjectName(a).localeCompare(getProjectName(b), "id"));
  }, [projects, search]);

  const toggleProject = (id) => {
    setProjectIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    const namaBersih = nama.trim();
    const tahunAngka = Number(tahun);
    const ids = [...new Set(projectIds.map(String).filter(Boolean))];

    if (!namaBersih) return setError("Nama KPI wajib diisi.");
    if (!BIDANG.some((item) => item.id === bidang)) {
      return setError("Pilih satu bidang KPI.");
    }
    if (!PERIODE.some((item) => item.id === periode)) {
      return setError("Pilih periode KPI.");
    }
    if (!Number.isInteger(tahunAngka) || tahunAngka < 2000 || tahunAngka > 9999) {
      return setError("Tahun harus berupa angka antara 2000–9999.");
    }
    if (!ids.length) return setError("Pilih minimal satu proyek.");

    const selectedProjects = (Array.isArray(projects) ? projects : [])
      .filter((project) => ids.includes(getProjectId(project)));

    if (selectedProjects.length !== ids.length) {
      return setError("Ada proyek yang tidak ditemukan. Muat ulang daftar proyek.");
    }

    const payload = {
      ...(kpi || {}),
      nama: namaBersih,
      bidang,
      periode,
      tahun: tahunAngka,
      projectIds: ids,
    };

    try {
      setSaving(true);
      await onSave?.(payload);
      onClose?.();
    } catch (err) {
      setError(err?.message || "KPI gagal disimpan. Silakan coba kembali.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px]">
      <form
        onSubmit={submit}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {mode === "edit" ? "Ubah Konfigurasi KPI" : "Tambah KPI"}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Target dan realisasi dihitung otomatis dari data bidang proyek.
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <label className={labelClass}>Nama KPI</label>
            <input className={inputClass} value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Penyelesaian Pengadaan Tanah" maxLength={120} autoFocus />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Bidang</label>
              <select className={inputClass} value={bidang} onChange={(e) => setBidang(e.target.value)}>
                <option value="">Pilih bidang</option>
                {BIDANG.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Periode</label>
              <select className={inputClass} value={periode} onChange={(e) => setPeriode(e.target.value)}>
                {PERIODE.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}
              </select>
            </div>
          </div>

          <div className="max-w-xs">
            <label className={labelClass}>Tahun</label>
            <input className={inputClass} type="number" min="2000" max="9999" value={tahun} onChange={(e) => setTahun(e.target.value)} />
          </div>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className={labelClass + " mb-0"}>Proyek yang dihitung</label>
              <span className="text-[11px] font-semibold text-[#216A9A]">{projectIds.length} proyek dipilih</span>
            </div>
            <div className="relative mb-2">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className={inputClass + " pl-9"} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau jenis proyek..." />
            </div>
            <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700">
              {daftarProyek.length ? daftarProyek.map((project) => {
                const id = getProjectId(project);
                const checked = projectIds.includes(id);
                return (
                  <label key={id} className="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-3 py-2.5 last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60">
                    <input type="checkbox" checked={checked} onChange={() => toggleProject(id)} className="h-4 w-4 rounded border-slate-300 text-[#216A9A] focus:ring-[#216A9A]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-slate-700 dark:text-slate-200">{getProjectName(project)}</span>
                      <span className="mt-0.5 block text-[10px] text-slate-400">{getProjectType(project)}</span>
                    </span>
                    {checked && <Check size={15} className="text-emerald-600" />}
                  </label>
                );
              }) : <p className="px-3 py-5 text-center text-xs text-slate-400">Proyek tidak ditemukan.</p>}
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
              Satu KPI hanya menggunakan satu bidang. Semua proyek yang dipilih akan dihitung dengan satuan dan rumus bidang tersebut.
            </p>
          </div>

          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3 dark:border-slate-800">
          <button type="button" onClick={onClose} disabled={saving} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Batal</button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#216A9A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19577f] disabled:cursor-wait disabled:opacity-60">
            <Save size={14} /> {saving ? "Menyimpan..." : "Simpan KPI"}
          </button>
        </div>
      </form>
    </div>
  );
}
