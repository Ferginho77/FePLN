
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { X, Search, ChevronDown } from "lucide-react";
import { isPersekotAktif } from "../../../utils/timelinePersekotAdapter";

const BIDANG = [
  { id: "pengadaan", label: "Pengadaan Tanah" },
  { id: "row", label: "Kompensasi ROW" },
  { id: "sertifikasi", label: "Sertifikasi" },
  { id: "perizinan", label: "Perizinan" },
];

const JENIS_PROYEK = [
  { id: "SUTT", label: "SUTT" },
  { id: "GI", label: "GI" },
  { id: "Pembangkit", label: "Pembangkit" },
];

const rupiahInput = (value) =>
  value === "" ? "" : String(value).replace(/\D/g, "");

const labelJenisProyek = (jenis) => {
  const value = String(jenis || "").toLowerCase();
  if (value.includes("saluran") || value === "sutt") return "SUTT";
  if (value.includes("gardu") || value === "gi") return "GI";
  if (value.includes("pembangkit")) return "Pembangkit";
  return "";
};

const getIdProyek = (project) =>
  String(project?.ProyekId || project?.id || "");

const getNamaProyek = (project) =>
  project?.NamaProyek || project?.nama || "Proyek tanpa nama";

const getTahapanBidang = ({
  bidangKey,
  projectId,
  pengadaanByProject,
  rowByProject,
  sertifikasiByProject,
  perizinanByProject,
  permitId,
}) => {
  if (bidangKey === "pengadaan") {
    return pengadaanByProject?.[projectId]?.tahapan || [];
  }

  if (bidangKey === "row") {
    return rowByProject?.[projectId]?.tahapan || [];
  }

  if (bidangKey === "sertifikasi") {
    return sertifikasiByProject?.[projectId]?.tahapan || [];
  }

  if (bidangKey === "perizinan") {
    const izin = (
      perizinanByProject?.[projectId]?.daftarIzin || []
    ).find((item) => String(item.id) === String(permitId));

    return izin?.tahapan || [];
  }

  return [];
};

function Field({ label, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:ring-blue-900/30";

export default function FormPersekot({
  open,
  onClose,
  onSubmit,
  projects = [],
  monthlyPlans = [],
  monthlyItems = [],
  entries = [],
  pengadaanByProject = {},
  rowByProject = {},
  sertifikasiByProject = {},
  perizinanByProject = {},
  initialEntry = null,
}) {
  const isEdit = Boolean(initialEntry);

  const [projectType, setProjectType] = useState("SUTT");
  const [projectSearch, setProjectSearch] = useState("");
  const [projectId, setProjectId] = useState("");
  const [bidangKey, setBidangKey] = useState("pengadaan");
  const [permitId, setPermitId] = useState("");
  const [stageId, setStageId] = useState("");
  const [monthlyItemId, setMonthlyItemId] = useState("");
  const [durationDays, setDurationDays] = useState("1");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [realizationAmount, setRealizationAmount] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    if (initialEntry) {
      setProjectId(String(initialEntry.projectId || ""));
      setProjectType(initialEntry.projectType || "SUTT");
      setBidangKey(initialEntry.bidangKey || "pengadaan");
      setPermitId(initialEntry.permitId ? String(initialEntry.permitId) : "");
      setStageId(String(initialEntry.stageId ?? ""));
      setMonthlyItemId(initialEntry.monthlyItemId || "");
      setDurationDays(String(initialEntry.durationDays || 1));
      setBudgetAmount(String(initialEntry.budgetAmount ?? ""));
      setRealizationAmount(String(initialEntry.realizationAmount ?? ""));
      const project = projects.find(
        (item) => getIdProyek(item) === String(initialEntry.projectId)
      );
      setProjectSearch(project ? getNamaProyek(project) : "");
    } else {
      setProjectType("SUTT");
      setProjectSearch("");
      setProjectId("");
      setBidangKey("pengadaan");
      setPermitId("");
      setStageId("");
      setMonthlyItemId("");
      setDurationDays("1");
      setBudgetAmount("");
      setRealizationAmount("");
    }

    setError("");
  }, [open, initialEntry, projects]);

  const proyekTersaring = useMemo(
    () =>
      projects.filter((project) => {
        const cocokJenis =
          labelJenisProyek(project.Jenis || project.jenis) === projectType;
        const cocokNama = getNamaProyek(project)
          .toLowerCase()
          .includes(projectSearch.toLowerCase());

        return cocokJenis && cocokNama;
      }),
    [projects, projectType, projectSearch]
  );

  const rencanaSiap = useMemo(() => {
    const planMap = new Map(
      monthlyPlans.map((plan) => [String(plan.id), plan])
    );

    return monthlyItems.filter((item) => {
      const plan = planMap.get(String(item.planId));
      const planConfirmed = ["READY", "REVISION_CONFIRMED"].includes(
        String(plan?.status || "").toUpperCase()
      );

      if (!planConfirmed) return false;

      const sudahAda = entries.some(
        (entry) =>
          String(entry.monthlyItemId) === String(item.id) &&
          isPersekotAktif(entry)
      );

      return !sudahAda;
    });
  }, [monthlyPlans, monthlyItems, entries]);

  const daftarIzin = perizinanByProject?.[projectId]?.daftarIzin || [];

  const izinTerpilih = daftarIzin.find(
    (izin) => String(izin.id) === String(permitId)
  );

  const tahapan = getTahapanBidang({
    bidangKey,
    projectId,
    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
    permitId,
  });

  const tahapTerpilih = tahapan.find(
    (item) => String(item.id) === String(stageId)
  );

  const aktivitasTerpilih = monthlyItems.find(
    (item) => String(item.id) === String(monthlyItemId)
  );



  if (!open) return null;

  const handleProjectType = (value) => {
    setProjectType(value);
    setProjectId("");
    setProjectSearch("");
    setPermitId("");
    setStageId("");
  };

  const handleBidang = (value) => {
    setBidangKey(value);
    setPermitId("");
    setStageId("");
  };

  const handleSimpan = (event) => {
    event.preventDefault();
    setError("");

    if (!isEdit && !monthlyItemId) {
      setError("Pilih aktivitas dari Rencana Anggaran yang sudah dikonfirmasi.");
      return;
    }

    if (!isEdit && !aktivitasTerpilih) {
      setError("Aktivitas Rencana Anggaran tidak ditemukan.");
      return;
    }

    if (!projectId || !bidangKey || !stageId) {
      setError("Proyek, bidang, dan tahapan wajib dipilih.");
      return;
    }

    if (bidangKey === "perizinan" && !permitId) {
      setError("Pilih jenis izin terlebih dahulu.");
      return;
    }

    const anggaran = Number(budgetAmount);
    const realisasi = Number(realizationAmount);
    const durasi = Number(durationDays);

    if (!Number.isFinite(anggaran) || anggaran <= 0) {
      setError("Anggaran Persekot harus lebih besar dari nol.");
      return;
    }

    if (!Number.isFinite(realisasi) || realisasi < 0 || realisasi > anggaran) {
      setError("Realisasi harus berada di antara nol dan nilai anggaran.");
      return;
    }

    if (!isEdit && (!Number.isFinite(durasi) || durasi < 1)) {
      setError("Durasi kegiatan minimal satu hari.");
      return;
    }

    onSubmit({
      monthlyItemId: isEdit ? initialEntry.monthlyItemId : monthlyItemId,
      monthlyPlanId: isEdit ? initialEntry.monthlyPlanId : aktivitasTerpilih.planId,
      planVersion: isEdit ? initialEntry.planVersion : (
        monthlyPlans.find((plan) => String(plan.id) === String(aktivitasTerpilih.planId))?.version || 1
      ),
      projectId,
      projectType,
      bidangKey,
      permitId: bidangKey === "perizinan" ? permitId : null,
      stageId,
      durationDays: isEdit ? Number(initialEntry.durationDays || 1) : durasi,
      budgetAmount: anggaran,
      realizationAmount: realisasi,
      activityName: aktivitasTerpilih?.activityName || initialEntry?.activityName || "",
      stageName: tahapTerpilih?.nama || tahapTerpilih?.name || initialEntry?.stageName || "",
      permitName: izinTerpilih?.nama || izinTerpilih?.jenisIzin || initialEntry?.permitName || "",
    });
  };

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm">
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isEdit ? "Ubah Nilai Persekot" : "Tambah Persekot Dinas"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isEdit
                ? "Relasi kegiatan dan Timeline tidak dapat diubah."
                : "Pilih aktivitas yang sudah dikonfirmasi pada Rencana Anggaran."}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSimpan} className="max-h-[75vh] space-y-4 overflow-y-auto p-5">
          {!isEdit && (
            <Field label="Aktivitas Rencana Anggaran *">
              <select className={inputClass} value={monthlyItemId} onChange={(event) => setMonthlyItemId(event.target.value)}>
                <option value="">Pilih aktivitas yang tersedia</option>
                {rencanaSiap.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.activityName} — {item.id}
                  </option>
                ))}
              </select>
              {rencanaSiap.length === 0 && (
                <span className="mt-1 block text-[11px] text-amber-600">
                  Belum ada aktivitas Rencana Anggaran terkonfirmasi yang tersedia.
                </span>
              )}
            </Field>
          )}

          {isEdit && (
            <div className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-800">
              <p className="font-semibold text-slate-700 dark:text-slate-200">{initialEntry.activityName || initialEntry.monthlyItemId}</p>
              <p className="mt-1 text-slate-500">Relasi proyek, bidang, izin, dan tahapan dikunci.</p>
            </div>
          )}

          {!isEdit && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {JENIS_PROYEK.map((jenis) => (
                  <label key={jenis.id} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${projectType === jenis.id ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300" : "border-slate-200 text-slate-500 dark:border-slate-700"}`}>
                    <input type="radio" name="projectType" value={jenis.id} checked={projectType === jenis.id} onChange={() => handleProjectType(jenis.id)} />
                    {jenis.label}
                  </label>
                ))}
              </div>

              <Field label="Cari dan Pilih Proyek *">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    className={`${inputClass} pl-9`}
                    value={projectSearch}
                    onChange={(event) => {
                      setProjectSearch(event.target.value);
                      setProjectId("");
                    }}
                    placeholder="Ketik nama proyek..."
                  />
                  <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
                <select className={`${inputClass} mt-2`} value={projectId} onChange={(event) => { setProjectId(event.target.value); setPermitId(""); setStageId(""); }}>
                  <option value="">Pilih proyek</option>
                  {proyekTersaring.map((project) => (
                    <option key={getIdProyek(project)} value={getIdProyek(project)}>
                      {getNamaProyek(project)}
                    </option>
                  ))}
                </select>
                {proyekTersaring.length === 0 && (
                  <span className="mt-1 block text-[11px] text-amber-600">Tidak ada proyek untuk jenis dan pencarian tersebut.</span>
                )}
              </Field>

              <Field label="Bidang *">
                <select className={inputClass} value={bidangKey} onChange={(event) => handleBidang(event.target.value)}>
                  {BIDANG.map((bidang) => <option key={bidang.id} value={bidang.id}>{bidang.label}</option>)}
                </select>
              </Field>

              {bidangKey === "perizinan" && (
                <Field label="Pilih Jenis Izin *">
                  <div className="grid gap-2 sm:grid-cols-2">
                    {daftarIzin.map((izin) => (
                      <label key={izin.id} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-xs ${permitId === String(izin.id) ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300" : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"}`}>
                        <input type="radio" name="permitId" value={izin.id} checked={permitId === String(izin.id)} onChange={() => { setPermitId(String(izin.id)); setStageId(""); }} />
                        {izin.nama || izin.jenisIzin}
                      </label>
                    ))}
                  </div>
                  {daftarIzin.length === 0 && <span className="text-[11px] text-amber-600">Data izin untuk proyek ini belum tersedia.</span>}
                </Field>
              )}

              <Field label="Tahapan *">
                <select className={inputClass} value={stageId} onChange={(event) => setStageId(event.target.value)} disabled={!projectId || (bidangKey === "perizinan" && !permitId)}>
                  <option value="">Pilih tahapan</option>
                  {tahapan.map((tahap) => (
                    <option key={tahap.id} value={tahap.id}>
                      {tahap.urutan ? `${tahap.urutan}. ` : ""}{tahap.nama || tahap.name}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            {!isEdit && (
              <Field label="Durasi (hari) *">
                <input className={inputClass} type="number" min="1" value={durationDays} onChange={(event) => setDurationDays(event.target.value)} />
              </Field>
            )}
            <Field label="Anggaran Persekot (Rp) *">
              <input className={inputClass} inputMode="numeric" value={budgetAmount} onChange={(event) => setBudgetAmount(rupiahInput(event.target.value))} placeholder="Contoh: 15000000" />
            </Field>
            <Field label="Realisasi (Rp) *">
              <input className={inputClass} inputMode="numeric" value={realizationAmount} onChange={(event) => setRealizationAmount(rupiahInput(event.target.value))} placeholder="Contoh: 10000000" />
            </Field>
          </div>

          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Batal</button>
            <button type="submit" disabled={!isEdit && rencanaSiap.length === 0} className="rounded-lg bg-[#0875D1] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
              {isEdit ? "Simpan Perubahan" : "Simpan Persekot"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
