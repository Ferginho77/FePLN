
import { useMemo, useState } from "react";
import { Plus, Search, Eye, Pencil, Trash2, Filter } from "lucide-react";

import { useProjectData } from "../../../context/ProjectDataContext";
import { useNotifikasi } from "../../notifikasi/NotifikasiProvider";

import FormPersekot from "./FormPersekot";
import DetailPersekot from "./DetailPersekot";
import VisualisasiPersekot from "./VisualisasiPersekot";

import {
  isPersekotAktif,
  angkaAman,
} from "../../../utils/timelinePersekotAdapter";

const BIDANG_LABEL = {
  pengadaan: "Pengadaan Tanah",
  row: "Kompensasi ROW",
  sertifikasi: "Sertifikasi",
  perizinan: "Perizinan",
};

const RUPIAH = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const TANGGAL = (value) => {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const STATUS = {
  APPROVED: "Disetujui",
  WAITING_APPROVAL: "Menunggu Persetujuan",
  REJECTED: "Ditolak",
  NOT_SUBMITTED: "Belum Diajukan",
};

const STATUS_STYLE = {
  APPROVED: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  WAITING_APPROVAL: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  REJECTED: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300",
  NOT_SUBMITTED: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

export default function PersekotDinas() {
  const {
    projects,
    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
    anggaranOperasional,
    updateAnggaranOperasional,
  } = useProjectData();

  const { tampilkanNotifikasi } = useNotifikasi();

  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [search, setSearch] = useState("");
  const [filterBidang, setFilterBidang] = useState("semua");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [filterProject, setFilterProject] = useState("semua");

  const data = anggaranOperasional || {};
  const entries = Array.isArray(data.persekotEntries) ? data.persekotEntries : [];
  const plans = Array.isArray(data.monthlyPlans) ? data.monthlyPlans : [];
  const items = Array.isArray(data.monthlyItems) ? data.monthlyItems : [];

  const projectMap = useMemo(
    () => new Map(projects.map((project) => [
      String(project.ProyekId || project.id),
      project,
    ])),
    [projects]
  );

  const filteredEntries = useMemo(() => {
    return entries
      .filter((entry) => !entry.deletedAt && entry.isDeleted !== true)
      .filter((entry) => {
        const project = projectMap.get(String(entry.projectId));
        const keyword = search.toLowerCase();

        const cocokSearch = [
          entry.id,
          entry.activityName,
          entry.monthlyItemId,
          project?.NamaProyek,
          entry.stageName,
          entry.permitName,
        ].some((value) => String(value || "").toLowerCase().includes(keyword));

        const cocokBidang = filterBidang === "semua" || entry.bidangKey === filterBidang;
        const cocokStatus = filterStatus === "semua" || String(entry.approvalStatus || "NOT_SUBMITTED").toUpperCase() === filterStatus;
        const cocokProject = filterProject === "semua" || String(entry.projectId) === filterProject;

        return cocokSearch && cocokBidang && cocokStatus && cocokProject;
      })
      .sort((a, b) =>
        String(b.createdAt || b.submittedAt || "").localeCompare(
          String(a.createdAt || a.submittedAt || "")
        )
      );
  }, [entries, projectMap, search, filterBidang, filterStatus, filterProject]);

  const handleTambah = (payload) => {
    const transaksiDuplikat = entries.some(
      (entry) =>
        String(entry.monthlyItemId) === String(payload.monthlyItemId) &&
        isPersekotAktif(entry)
    );

    if (transaksiDuplikat) {
      tampilkanNotifikasi("duplikat", "Aktivitas tersebut sudah memiliki Persekot Dinas aktif.");
      return;
    }

    const now = new Date().toISOString();
    const id = `PD-${new Date().getFullYear()}-${String(
      entries.length + 1
    ).padStart(3, "0")}`;

    const newEntry = {
      ...payload,
      id,
      realizationStatus:
        payload.realizationAmount <= 0
          ? "NONE"
          : payload.realizationAmount < payload.budgetAmount
            ? "PARTIAL"
            : "FULL",
      approvalStatus: "NOT_SUBMITTED",
      submittedAt: null,
      approvedAt: null,
      approvedBy: null,
      approvalNote: "",
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      deletedBy: null,
      deletionReason: "",
    };

    updateAnggaranOperasional((current) => ({
      ...current,
      persekotEntries: [...(current.persekotEntries || []), newEntry],
      monthlyItems: (current.monthlyItems || []).map((item) =>
        String(item.id) === String(payload.monthlyItemId)
          ? {
              ...item,
              persekotId: id,
              followUpStatus: "IN_PERSEKOT",
              updatedAt: now,
            }
          : item
      ),
    }));

    setShowForm(false);
    tampilkanNotifikasi("tambah", "Transaksi Persekot Dinas berhasil ditambahkan dan terhubung ke Timeline.");
  };

  const handleEdit = (payload) => {
    const targetId = editingEntry?.id;
    if (!targetId) return;

    const now = new Date().toISOString();

    updateAnggaranOperasional((current) => ({
      ...current,
      persekotEntries: (current.persekotEntries || []).map((entry) =>
        entry.id === targetId
          ? {
              ...entry,
              budgetAmount: payload.budgetAmount,
              realizationAmount: payload.realizationAmount,
              realizationStatus:
                payload.realizationAmount <= 0
                  ? "NONE"
                  : payload.realizationAmount < payload.budgetAmount
                    ? "PARTIAL"
                    : "FULL",
              updatedAt: now,
            }
          : entry
      ),
    }));

    setEditingEntry(null);
    setSelectedEntry(null);
    tampilkanNotifikasi("simpan", "Nilai anggaran dan realisasi Persekot berhasil diperbarui.");
  };

  const bukaHapus = (entry) => {
    setSelectedEntry(null);
    setDeleteReason("");
    setDeleteTarget(entry);
  };

  const handleHapus = () => {
    if (!deleteTarget) return;

    const now = new Date().toISOString();
    const reason = deleteReason.trim();

    if (!reason) {
      tampilkanNotifikasi("duplikat", "Alasan penghapusan wajib diisi untuk audit.");
      return;
    }

    updateAnggaranOperasional((current) => ({
      ...current,
      persekotEntries: (current.persekotEntries || []).map((entry) =>
        entry.id === deleteTarget.id
          ? {
              ...entry,
              deletedAt: now,
              deletedBy: "USER",
              deletionReason: reason,
              updatedAt: now,
            }
          : entry
      ),
      monthlyItems: (current.monthlyItems || []).map((item) =>
        String(item.id) === String(deleteTarget.monthlyItemId)
          ? {
              ...item,
              persekotId: null,
              followUpStatus: "PENDING",
              updatedAt: now,
            }
          : item
      ),
      auditLogs: [
        ...(current.auditLogs || []),
        {
          id: `PD-AUDIT-${Date.now()}`,
          persekotId: deleteTarget.id,
          action: "DELETE",
          reason,
          actor: "USER",
          createdAt: now,
        },
      ],
    }));

    setDeleteTarget(null);
    tampilkanNotifikasi("hapus", "Persekot dihapus. Aktivitas Rencana Anggaran tersedia kembali.");
  };

  const totalAktif = entries.filter(isPersekotAktif);
  const totalAnggaran = totalAktif.reduce((sum, item) => sum + angkaAman(item.budgetAmount), 0);
  const totalRealisasi = totalAktif.reduce((sum, item) => sum + angkaAman(item.realizationAmount), 0);

  return (
    <div className="space-y-5">
      <VisualisasiPersekot entries={entries} />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Daftar Persekot Dinas</h3>
            <p className="mt-1 text-xs text-slate-500">
              {totalAktif.length} transaksi aktif · {RUPIAH(totalAnggaran)} anggaran · {RUPIAH(totalRealisasi)} realisasi
            </p>
          </div>
          <button type="button" onClick={() => setShowForm(true)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700">
            <Plus size={16} /> Tambah Persekot
          </button>
        </div>

        <div className="grid gap-2 border-b border-slate-100 p-4 dark:border-slate-800 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari transaksi, aktivitas, atau proyek..." className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <select value={filterBidang} onChange={(event) => setFilterBidang(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950">
            <option value="semua">Semua Bidang</option>
            {Object.entries(BIDANG_LABEL).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950">
            <option value="semua">Semua Status</option>
            <option value="NOT_SUBMITTED">Belum Diajukan</option>
            <option value="WAITING_APPROVAL">Menunggu Persetujuan</option>
            <option value="APPROVED">Disetujui</option>
            <option value="REJECTED">Ditolak</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <Filter size={14} className="text-slate-400" />
          <span className="text-[11px] text-slate-500">Proyek:</span>
          <select value={filterProject} onChange={(event) => setFilterProject(event.target.value)} className="max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950">
            <option value="semua">Semua Proyek</option>
            {projects.map((project) => (
              <option key={project.ProyekId || project.id} value={project.ProyekId || project.id}>
                {project.NamaProyek}
              </option>
            ))}
          </select>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Tidak ada transaksi Persekot</p>
            <p className="mt-1 text-xs text-slate-400">Coba ubah filter atau tambahkan transaksi baru.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-400 dark:bg-slate-800/60">
                <tr>
                  <th className="px-4 py-3">ID / Aktivitas</th>
                  <th className="px-4 py-3">Proyek</th>
                  <th className="px-4 py-3">Bidang / Tahapan</th>
                  <th className="px-4 py-3">Anggaran</th>
                  <th className="px-4 py-3">Realisasi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredEntries.map((entry) => {
                  const project = projectMap.get(String(entry.projectId));
                  const status = String(entry.approvalStatus || "NOT_SUBMITTED").toUpperCase();

                  return (
                    <tr key={entry.id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{entry.id}</p>
                        <p className="mt-1 max-w-[220px] truncate text-[11px] text-slate-500">{entry.activityName || entry.monthlyItemId}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{TANGGAL(entry.createdAt || entry.submittedAt)}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{project?.NamaProyek || entry.projectId}</td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{BIDANG_LABEL[entry.bidangKey] || entry.bidangKey}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{entry.stageName || `Tahap ${entry.stageId}`}</p>
                        {entry.permitName && <p className="mt-1 text-[10px] text-blue-600">{entry.permitName}</p>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200">{RUPIAH(entry.budgetAmount)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{RUPIAH(entry.realizationAmount)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${STATUS_STYLE[status] || STATUS_STYLE.NOT_SUBMITTED}`}>
                          {STATUS[status] || status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" title="Detail" onClick={() => setSelectedEntry(entry)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"><Eye size={15} /></button>
                          <button type="button" title="Ubah anggaran/realisasi" onClick={() => setEditingEntry(entry)} disabled={!isPersekotAktif(entry)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-30 dark:hover:bg-blue-500/10"><Pencil size={15} /></button>
                          <button type="button" title="Hapus" onClick={() => bukaHapus(entry)} disabled={!isPersekotAktif(entry)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 dark:hover:bg-red-500/10"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <FormPersekot
        open={showForm || Boolean(editingEntry)}
        onClose={() => { setShowForm(false); setEditingEntry(null); }}
        onSubmit={editingEntry ? handleEdit : handleTambah}
        initialEntry={editingEntry}
        projects={projects}
        monthlyPlans={plans}
        monthlyItems={items}
        entries={entries}
        pengadaanByProject={pengadaanByProject}
        rowByProject={rowByProject}
        sertifikasiByProject={sertifikasiByProject}
        perizinanByProject={perizinanByProject}
      />

      {selectedEntry && (
        <DetailPersekot
          entry={selectedEntry}
          project={projectMap.get(String(selectedEntry.projectId))}
          onClose={() => setSelectedEntry(null)}
          onEdit={() => {
            setEditingEntry(selectedEntry);
            setSelectedEntry(null);
          }}
          onDelete={() => bukaHapus(selectedEntry)}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl animate-in fade-in zoom-in-95 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Hapus Persekot Dinas?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Transaksi {deleteTarget.id} tidak lagi dihitung pada Timeline. Aktivitas Rencana Anggaran akan tersedia kembali. Riwayat transaksi tetap disimpan untuk audit.
            </p>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Alasan penghapusan *</span>
              <textarea value={deleteReason} onChange={(event) => setDeleteReason(event.target.value)} rows={3} className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950" placeholder="Tuliskan alasan penghapusan..." />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">Batal</button>
              <button type="button" onClick={handleHapus} disabled={!deleteReason.trim()} className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50">Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
