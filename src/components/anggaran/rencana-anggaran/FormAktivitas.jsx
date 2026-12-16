
import {
  Plus,
  Trash2,
  Lock,
  Layers3,
  ListChecks,
  Wallet,
  Search,
} from "lucide-react";

import { useState } from "react";

const labelClass =
  "mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400";

export default function FormAktivitas({
  rows,
  projectSearch,
  setProjectSearch,
  projectPickerMode,
  setProjectPickerMode,
  proyekBerdasarkanJenis,
  proyekTerpilih,
  izinTerpilih,
  getTahapan,
  handleProjectTypeChange,
  handleProjectChange,
  clearProjectSelection,
  handleBidangChange,
  handlePermitChange,
  handleStageChange,
  updateRow,
  tambahAktivitas,
  setDeleteIndex,
  JENIS_PROYEK,
  BIDANG,
  inputClass,
  formatRupiahInput,
}) {
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Rincian Aktivitas
          </h3>
          <p className="mt-1 text-[11px] text-slate-400">
            Aktivitas terbentuk dari pilihan proyek, bidang, dan tahapan.
          </p>
        </div>

        <button
          type="button"
          onClick={tambahAktivitas}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-[#216A9A] transition hover:bg-blue-50 dark:border-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-500/10"
        >
          <Plus size={14} />
          Tambah Aktivitas
        </button>
      </div>

      <div className="space-y-3">
        {rows.map((row, index) => {
          const locked = Boolean(row.persekotId);
          const project = proyekTerpilih(row.projectId);
          const izinOptions = izinTerpilih(row.projectId);
          const tahapanOptions = getTahapan(row);

          const keyword = String(
            projectSearch[index] ?? row.projectName ?? "",
          )
            .trim()
            .toLowerCase();

          const projectOptions = proyekBerdasarkanJenis(
            row.projectType,
          ).filter((item) =>
            String(item.NamaProyek || "")
              .toLowerCase()
              .includes(keyword),
          );

          return (
            <article
              key={row.id || `aktivitas-${index}`}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300">
                    {index + 1}
                  </span>

                  <div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Aktivitas {index + 1}
                    </p>

                    {locked && (
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-slate-400">
                        <Lock size={10} />
                        Sudah terhubung ke Persekot Dinas
                      </p>
                    )}
                  </div>
                </div>

                {!locked && rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDeleteIndex(index)}
                    title="Hapus aktivitas"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {/* JENIS PROYEK */}
                <label>
                  <span className={labelClass}>Jenis Proyek</span>

                  <select
                    value={row.projectType}
                    disabled={locked}
                    onChange={(event) =>
                      handleProjectTypeChange(
                        index,
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">Pilih Jenis Proyek</option>

                    {JENIS_PROYEK.map((jenis) => (
                      <option key={jenis} value={jenis}>
                        {jenis}
                      </option>
                    ))}
                  </select>
                </label>

                {/* METODE PILIH PROYEK */}
                <div>
                  <span className={labelClass}>
                    Metode Pilih Proyek
                  </span>

                  <div className="flex rounded-lg border border-slate-200 p-1 dark:border-slate-700">
                    {[
                      { value: "search", label: "Cari Proyek" },
                      { value: "list", label: "Daftar Proyek" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        disabled={locked || !row.projectType}
                        onClick={() =>
                          setProjectPickerMode((current) => ({
                            ...current,
                            [index]: option.value,
                          }))
                        }
                        className={`flex-1 rounded-md px-2 py-2 text-[10px] font-semibold transition ${
                          (projectPickerMode[index] || "search") ===
                          option.value
                            ? "bg-[#216A9A] text-white"
                            : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* PENCARIAN / DAFTAR PROYEK */}
                <div className="md:col-span-2">
                  <span className={labelClass}>Proyek</span>

                  {(projectPickerMode[index] || "search") ===
                  "search" ? (
                    <div>
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 left-0 z-10 flex w-10 items-center justify-center text-slate-400">
                          <Search size={14} strokeWidth={2} />
                        </span>

                        <input
                          type="text"
                          value={
                            projectSearch[index] ??
                            row.projectName ??
                            ""
                          }
                          disabled={locked || !row.projectType}
                          onChange={(event) => {
                            const value = event.target.value;

                            setProjectSearch((current) => ({
                              ...current,
                              [index]: value,
                            }));

                            if (row.projectId) {
                              clearProjectSelection(index);
                            }
                          }}
                          placeholder={
                            row.projectType
                              ? "Ketik nama proyek untuk mencari..."
                              : "Pilih jenis proyek terlebih dahulu"
                          }
                          className={`${inputClass} h-10 pl-10 pr-3`}
                        />
                      </div>

                      {!locked &&
                        row.projectType &&
                        !row.projectId &&
                        keyword && (
                          <div className="mt-1 max-h-40 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                            {projectOptions.length > 0 ? (
                              projectOptions.map((item) => (
                                <button
                                  key={item.ProyekId || item.id}
                                  type="button"
                                  onClick={() =>
                                    handleProjectChange(
                                      index,
                                      item.ProyekId || item.id,
                                    )
                                  }
                                  className="block w-full px-3 py-2.5 text-left text-xs text-slate-700 transition hover:bg-blue-50 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                  {item.NamaProyek}
                                </button>
                              ))
                            ) : (
                              <p className="px-3 py-3 text-[11px] text-slate-400">
                                Tidak ada proyek dengan nama tersebut.
                              </p>
                            )}
                          </div>
                        )}
                    </div>
                  ) : (
                    <select
                      value={row.projectId}
                      disabled={locked || !row.projectType}
                      onChange={(event) =>
                        handleProjectChange(
                          index,
                          event.target.value,
                        )
                      }
                      className={inputClass}
                    >
                      <option value="">Pilih dari daftar proyek</option>

                      {proyekBerdasarkanJenis(
                        row.projectType,
                      ).map((item) => (
                        <option
                          key={item.ProyekId || item.id}
                          value={item.ProyekId || item.id}
                        >
                          {item.NamaProyek}
                        </option>
                      ))}
                    </select>
                  )}

                  {row.projectType === "Pembangkit" &&
                    proyekBerdasarkanJenis("Pembangkit").length ===
                      0 && (
                      <p className="mt-1 text-[10px] text-amber-600">
                        Data dummy proyek Pembangkit belum tersedia.
                      </p>
                    )}

                  {row.projectName && (
                    <p className="mt-1 text-[10px] text-emerald-600">
                      Proyek dipilih: {row.projectName}
                    </p>
                  )}
                </div>

                {/* BIDANG */}
                <label>
                  <span className={labelClass}>Bidang</span>

                  <div className="relative">
                    <Layers3
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      value={row.bidangKey}
                      disabled={locked || !row.projectId}
                      onChange={(event) =>
                        handleBidangChange(
                          index,
                          event.target.value,
                        )
                      }
                      className={`${inputClass} pl-9`}
                    >
                      <option value="">Pilih Bidang</option>

                      {BIDANG.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                {/* JENIS IZIN */}
                {row.bidangKey === "perizinan" && (
                  <label>
                    <span className={labelClass}>Jenis Izin</span>

                    <select
                      value={row.permitId || ""}
                      disabled={locked}
                      onChange={(event) =>
                        handlePermitChange(
                          index,
                          event.target.value,
                        )
                      }
                      className={inputClass}
                    >
                      <option value="">Pilih Jenis Izin</option>

                      {izinOptions.map((izin) => (
                        <option key={izin.id} value={izin.id}>
                          {izin.jenisIzin}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {/* TAHAPAN */}
                <label
                  className={
                    row.bidangKey === "perizinan"
                      ? ""
                      : "md:col-span-2"
                  }
                >
                  <span className={labelClass}>Tahapan</span>

                  <div className="relative">
                    <ListChecks
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      value={row.stageId}
                      disabled={
                        locked ||
                        !row.bidangKey ||
                        (row.bidangKey === "perizinan" &&
                          !row.permitId)
                      }
                      onChange={(event) =>
                        handleStageChange(
                          index,
                          event.target.value,
                        )
                      }
                      className={`${inputClass} pl-9`}
                    >
                      <option value="">Pilih Tahapan</option>

                      {tahapanOptions.map((tahap) => (
                        <option
                          key={String(tahap.id)}
                          value={String(tahap.id)}
                        >
                          {tahap.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                {/* ESTIMASI ANGGARAN */}
                <label className="md:col-span-2">
                  <span className={labelClass}>
                    Estimasi Anggaran
                  </span>

                  <div className="relative">
                    <Wallet
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      inputMode="numeric"
                      value={row.estimatedBudget}
                      disabled={locked}
                      onChange={(event) =>
                        updateRow(
                          index,
                          "estimatedBudget",
                          formatRupiahInput(event.target.value),
                        )
                      }
                      placeholder="Contoh: 25.000.000"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </label>
              </div>

              {project && (
                <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                  <p className="text-[10px] text-slate-500">
                    Jenis proyek:{" "}
                    <strong className="font-semibold text-slate-700 dark:text-slate-200">
                      {row.projectType}
                    </strong>
                  </p>
                </div>
              )}

              {row.stageName && (
                <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-2 dark:border-blue-900/40 dark:bg-blue-500/10">
                  <p className="text-[10px] font-semibold text-[#216A9A] dark:text-blue-300">
                    Aktivitas yang dipilih
                  </p>

                  <p className="mt-1 text-xs font-bold text-slate-700 dark:text-slate-200">
                    {row.bidangName}
                    {row.permitName ? ` · ${row.permitName}` : ""}
                    {" · "}
                    {row.stageName}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
