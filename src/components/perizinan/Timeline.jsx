
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  CalendarCheck,
  Save,
  AlertCircle,
  X,
  CheckCircle2,
} from "lucide-react";

import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

// =====================================
// HELPER TANGGAL
// =====================================

const parseTanggal = (value) => {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const tambahHari = (date, jumlah) => {
  if (!date) return null;

  const hasil = new Date(date);
  hasil.setDate(hasil.getDate() + jumlah);

  return hasil;
};

const toInputDate = (date) => {
  if (!date) return "";

  const tahun = date.getFullYear();
  const bulan = String(date.getMonth() + 1).padStart(2, "0");
  const hari = String(date.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
};

const formatTanggal = (date) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

// =====================================
// HELPER ANGKA
// =====================================

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatInputAngka = (value) => {
  const angka = String(value ?? "").replace(/\D/g, "");

  return angka
    ? new Intl.NumberFormat("id-ID").format(Number(angka))
    : "";
};

// =====================================
// HELPER STATUS
// =====================================

const getStatusTahapan = (index, tahapAktif, totalTahapan) => {
  if (index < tahapAktif) {
    return {
      label: "Selesai",
      className: "bg-emerald-50 text-emerald-700",
      dotClass: "bg-emerald-500",
    };
  }

  if (index === tahapAktif) {
    if (tahapAktif >= totalTahapan - 1) {
      return {
        label: "Selesai",
        className: "bg-emerald-50 text-emerald-700",
        dotClass: "bg-emerald-500",
      };
    }

    return {
      label: "Sedang berjalan",
      className: "bg-blue-50 text-blue-700",
      dotClass: "bg-blue-500",
    };
  }

  return {
    label: "Belum dimulai",
    className: "bg-slate-100 text-slate-500",
    dotClass: "bg-slate-300",
  };
};

// =====================================
// KOMPONEN UTAMA
// =====================================

export default function Timeline({ izin, onChangeIzin, onDirtyChange }) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [draftTanggalMulai, setDraftTanggalMulai] = useState("");
  const [draftTahapan, setDraftTahapan] = useState([]);
  const [showConfirm, setShowConfirm] = useState(false);

  // Sinkronisasi data saat jenis izin yang dipilih berubah
  // atau data izin berhasil diperbarui dari parent.
  useEffect(() => {
    if (!izin) {
      setDraftTanggalMulai("");
      setDraftTahapan([]);
      setShowConfirm(false);
      return;
    }

    setDraftTanggalMulai(izin.tanggalMulai || "");

    setDraftTahapan(
      (izin.tahapan || []).map((item) => ({
        ...item,
        durasiHari: item.durasiHari ?? 0,
        anggaranRencana: item.anggaranRencana ?? 0,
        anggaranRealisasi: item.anggaranRealisasi ?? 0,
      }))
    );

    setShowConfirm(false);
  }, [izin?.id, izin?.updatedAt]);

  // =====================================
  // PERHITUNGAN TIMELINE
  // =====================================

  const timelineData = useMemo(() => {
    let tanggalBerikutnya = parseTanggal(draftTanggalMulai);
    let rantaiTanggalValid = Boolean(tanggalBerikutnya);

    return draftTahapan.map((item) => {
      const durasi = Math.max(0, Number(item.durasiHari) || 0);

      const tanggalAwal = rantaiTanggalValid
        ? new Date(tanggalBerikutnya)
        : null;

      const tanggalAkhir =
        tanggalAwal && durasi > 0
          ? tambahHari(tanggalAwal, durasi - 1)
          : null;

      if (tanggalAkhir && durasi > 0) {
        tanggalBerikutnya = tambahHari(tanggalAkhir, 1);
        rantaiTanggalValid = true;
      } else {
        tanggalBerikutnya = null;
        rantaiTanggalValid = false;
      }

      const rencana = Number(item.anggaranRencana) || 0;
      const realisasi = Number(item.anggaranRealisasi) || 0;

      return {
        ...item,
        durasi,
        tanggalAwal,
        tanggalAkhir,
        rencana,
        realisasi,
        selisih: rencana - realisasi,
      };
    });
  }, [draftTahapan, draftTanggalMulai]);

  // =====================================
  // RINGKASAN
  // =====================================

  const ringkasan = useMemo(() => {
    const totalDurasi = timelineData.reduce(
      (total, item) => total + item.durasi,
      0
    );

    const totalRencana = timelineData.reduce(
      (total, item) => total + item.rencana,
      0
    );

    const totalRealisasi = timelineData.reduce(
      (total, item) => total + item.realisasi,
      0
    );

    const tahapanTerakhir = [...timelineData]
      .reverse()
      .find((item) => item.tanggalAkhir);

    return {
      totalDurasi,
      totalRencana,
      totalRealisasi,
      selisih: totalRencana - totalRealisasi,
      estimasiSelesai: tahapanTerakhir?.tanggalAkhir || null,
    };
  }, [timelineData]);

  const dataAwal = (izin?.tahapan || []).map((item) => ({
    ...item,
    durasiHari: item.durasiHari ?? 0,
    anggaranRencana: item.anggaranRencana ?? 0,
    anggaranRealisasi: item.anggaranRealisasi ?? 0,
  }));

  const adaPerubahan =
    draftTanggalMulai !== (izin?.tanggalMulai || "") ||
    JSON.stringify(draftTahapan) !== JSON.stringify(dataAwal);

  // Beri tahu parent ketika draft berubah agar perpindahan menu
  // dapat dicegah sebelum perubahan disimpan.
  useEffect(() => {
    onDirtyChange?.(adaPerubahan);
  }, [adaPerubahan, onDirtyChange]);

  // =====================================
  // INPUT TAHAPAN
  // =====================================

  const handleChangeTahapan = (id, field, value) => {
    const angka =
      value === "" ? "" : Math.max(0, Number(value) || 0);

    setDraftTahapan((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, [field]: angka }
          : item
      )
    );
  };

  // =====================================
  // SIMPAN DAN KONFIRMASI
  // =====================================

  const handleSimpan = () => {
    if (!izin || !adaPerubahan) return;

    if (!draftTanggalMulai) {
      tampilkanNotifikasi("simpan");
      return;
    }

    setShowConfirm(true);
  };

  const konfirmasiSimpan = () => {
    if (!izin) return;

    const tahapanTersimpan = timelineData.map((item) => ({
      ...item,
      durasiHari: Number(item.durasiHari) || 0,
      anggaranRencana: Number(item.anggaranRencana) || 0,
      anggaranRealisasi: Number(item.anggaranRealisasi) || 0,
      tanggalMulai: toInputDate(item.tanggalAwal),
      tanggalSelesai: toInputDate(item.tanggalAkhir),
    }));

    const totalRencana = tahapanTersimpan.reduce(
      (total, item) => total + item.anggaranRencana,
      0
    );

    const totalRealisasi = tahapanTersimpan.reduce(
      (total, item) => total + item.anggaranRealisasi,
      0
    );

    onChangeIzin?.({
      ...izin,
      tanggalMulai: draftTanggalMulai,
      targetTanggalSelesai: toInputDate(ringkasan.estimasiSelesai),
      tahapan: tahapanTersimpan,
      anggaranRencana: totalRencana,
      anggaranRealisasi: totalRealisasi,
      updatedAt: new Date().toISOString(),
    });

    setShowConfirm(false);
    tampilkanNotifikasi("simpan");
  };

  // =====================================
  // EMPTY STATE
  // =====================================

  if (!izin) {
    return (
      <EmptyState
        title="Pilih jenis izin terlebih dahulu"
        description="Timeline mengikuti jenis izin yang dipilih pada card progres."
      />
    );
  }

  if (!draftTahapan.length) {
    return (
      <EmptyState
        title="Tahapan belum tersedia"
        description="Periksa kembali data tahapan untuk jenis izin ini."
      />
    );
  }

  const tahapAktif = Math.max(
    0,
    Math.min(
      Number(izin.tahapAktif) || 0,
      draftTahapan.length - 1
    )
  );

  return (
    <>
      <div className="space-y-3">

        {/* =====================================
            RINGKASAN
        ====================================== */}

        <section className="grid grid-cols-1 gap-2 sm:grid-cols-3">

          {/* TANGGAL MULAI - INPUT DIGABUNG DI SINI */}

          <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2">
            <div className="mb-1.5 flex items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
                <CalendarDays size={15} />
              </div>

              <label
                htmlFor="timeline-tanggal-mulai"
                className="text-[10px] text-slate-400"
              >
                Tanggal Mulai
              </label>
            </div>

            <input
              id="timeline-tanggal-mulai"
              type="date"
              value={draftTanggalMulai}
              onChange={(event) =>
                setDraftTanggalMulai(event.target.value)
              }
              className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1 text-[10px] font-medium text-slate-500">
              {draftTanggalMulai
                ? formatTanggal(parseTanggal(draftTanggalMulai))
                : "Belum ditentukan PIC"}
            </p>
          </div>

          <SummaryItem
            icon={<Clock3 size={15} />}
            label="Total Durasi"
            value={`${formatAngka(ringkasan.totalDurasi)} Hari`}
          />

          <SummaryItem
            icon={<CalendarCheck size={15} />}
            label="Estimasi Selesai"
            value={formatTanggal(ringkasan.estimasiSelesai)}
          />
        </section>

        {!draftTanggalMulai && (
          <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5">
            <AlertCircle
              size={15}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <p className="text-[11px] leading-relaxed text-amber-800">
              Tanggal mulai belum ditentukan. Isi tanggal mulai pada
              ringkasan di atas agar jadwal tahapan dapat dihitung.
            </p>
          </div>
        )}

        {/* =====================================
            RINGKASAN ANGGARAN
        ====================================== */}

        <section className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
          <BudgetItem
            label="Anggaran Rencana"
            value={ringkasan.totalRencana}
          />

          <BudgetItem
            label="Anggaran Realisasi"
            value={ringkasan.totalRealisasi}
            color="text-blue-700"
          />

          <BudgetItem
            label="Selisih"
            value={ringkasan.selisih}
            color={
              ringkasan.selisih > 0
                ? "text-emerald-600"
                : ringkasan.selisih < 0
                  ? "text-red-600"
                  : "text-slate-700"
            }
          />
        </section>

        {/* =====================================
            HEADER TIMELINE
        ====================================== */}

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">

          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <CalendarDays
                size={16}
                className="shrink-0 text-blue-700"
              />

              <h3 className="truncate text-xs font-semibold text-slate-800">
                Timeline {izin.jenisIzin}
              </h3>
            </div>

            <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
              {draftTahapan.length} Tahapan
            </span>
          </div>

          {/* =====================================
              TABEL DESKTOP
          ====================================== */}

          <div className="hidden xl:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <TableHead className="w-10 text-center">No</TableHead>
                  <TableHead>Tahapan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tanggal Mulai</TableHead>
                  <TableHead>Tanggal Selesai</TableHead>
                  <TableHead>Durasi</TableHead>
                  <TableHead>Anggaran Rencana</TableHead>
                  <TableHead>Anggaran Realisasi</TableHead>
                  <TableHead className="text-right">Selisih</TableHead>
                </tr>
              </thead>

              <tbody>
                {timelineData.map((item, index) => {
                  const status = getStatusTahapan(
                    index,
                    tahapAktif,
                    timelineData.length
                  );

                  return (
                    <tr
                      key={item.id ?? index}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60"
                    >
                      <td className="px-3 py-2.5 text-center text-[11px] font-semibold text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </td>

                      <td className="px-2 py-2.5">
                        <span className="text-[11px] font-semibold text-slate-700">
                          {item.nama}
                        </span>
                      </td>

                      <td className="px-2 py-2.5">
                        <StatusBadge status={status} />
                      </td>

                      <td className="whitespace-nowrap px-2 py-2.5 text-[11px] text-slate-600">
                        {formatTanggal(item.tanggalAwal)}
                      </td>

                      <td className="whitespace-nowrap px-2 py-2.5 text-[11px] text-slate-600">
                        {formatTanggal(item.tanggalAkhir)}
                      </td>

                      <td className="w-28 px-2 py-2">
                        <CompactInput
                          value={item.durasiHari}
                          suffix="Hari"
                          onChange={(value) =>
                            handleChangeTahapan(
                              item.id,
                              "durasiHari",
                              value
                            )
                          }
                        />
                      </td>

                      <td className="w-36 px-2 py-2">
                        <CompactInput
                          value={item.anggaranRencana}
                          currency
                          onChange={(value) =>
                            handleChangeTahapan(
                              item.id,
                              "anggaranRencana",
                              value
                            )
                          }
                        />
                      </td>

                      <td className="w-36 px-2 py-2">
                        <CompactInput
                          value={item.anggaranRealisasi}
                          currency
                          onChange={(value) =>
                            handleChangeTahapan(
                              item.id,
                              "anggaranRealisasi",
                              value
                            )
                          }
                        />
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <span
                          className={`text-[11px] font-semibold ${
                            item.selisih > 0
                              ? "text-emerald-600"
                              : item.selisih < 0
                                ? "text-red-600"
                                : "text-slate-500"
                          }`}
                        >
                          {formatRupiah(item.selisih)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* =====================================
              TABLET DAN MOBILE
          ====================================== */}

          <div className="divide-y divide-slate-100 xl:hidden">
            {timelineData.map((item, index) => {
              const status = getStatusTahapan(
                index,
                tahapAktif,
                timelineData.length
              );

              return (
                <article
                  key={item.id ?? index}
                  className="space-y-2.5 px-3 py-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 text-[10px] font-semibold text-slate-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0">
                        <p className="text-xs font-semibold leading-relaxed text-slate-700">
                          {item.nama}
                        </p>

                        <div className="mt-1">
                          <StatusBadge status={status} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3">
                    <div>
                      <InputLabel>Tanggal Mulai</InputLabel>
                      <p className="text-[11px] font-semibold text-slate-700">
                        {formatTanggal(item.tanggalAwal)}
                      </p>
                    </div>

                    <div>
                      <InputLabel>Tanggal Selesai</InputLabel>
                      <p className="text-[11px] font-semibold text-slate-700">
                        {formatTanggal(item.tanggalAkhir)}
                      </p>
                    </div>

                    <div>
                      <InputLabel>Durasi</InputLabel>
                      <CompactInput
                        value={item.durasiHari}
                        suffix="Hari"
                        onChange={(value) =>
                          handleChangeTahapan(
                            item.id,
                            "durasiHari",
                            value
                          )
                        }
                      />
                    </div>

                    <div>
                      <InputLabel>Selisih Anggaran</InputLabel>
                      <p
                        className={`pt-2 text-[11px] font-semibold ${
                          item.selisih > 0
                            ? "text-emerald-600"
                            : item.selisih < 0
                              ? "text-red-600"
                              : "text-slate-600"
                        }`}
                      >
                        {formatRupiah(item.selisih)}
                      </p>
                    </div>

                    <div className="col-span-2">
                      <InputLabel>Anggaran Rencana</InputLabel>
                      <CompactInput
                        value={item.anggaranRencana}
                        currency
                        onChange={(value) =>
                          handleChangeTahapan(
                            item.id,
                            "anggaranRencana",
                            value
                          )
                        }
                      />
                    </div>

                    <div className="col-span-2">
                      <InputLabel>Anggaran Realisasi</InputLabel>
                      <CompactInput
                        value={item.anggaranRealisasi}
                        currency
                        onChange={(value) =>
                          handleChangeTahapan(
                            item.id,
                            "anggaranRealisasi",
                            value
                          )
                        }
                      />
                    </div>
                  </div>

                  {!item.tanggalAwal && draftTanggalMulai && (
                    <p className="text-[10px] text-amber-600">
                      Tanggal menunggu durasi tahap sebelumnya.
                    </p>
                  )}
                </article>
              );
            })}
          </div>

          {/* FOOTER */}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-3 py-2">
            <p className="text-[10px] text-slate-400">
              Tanggal dihitung otomatis berdasarkan durasi.
            </p>

            <p className="text-[10px] font-semibold text-slate-600">
              Total: {formatAngka(ringkasan.totalDurasi)} hari
            </p>
          </div>
        </section>

        {/* =====================================
            TOMBOL SIMPAN
        ====================================== */}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSimpan}
            disabled={!adaPerubahan || !draftTanggalMulai}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Save size={14} />
            Simpan Perubahan
          </button>
        </div>
      </div>

      {/* =====================================
          DIALOG KONFIRMASI PERUBAHAN
      ====================================== */}

      {showConfirm && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[8px]"
          style={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowConfirm(false);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="konfirmasi-timeline-title"
            className="perizinan-dialog-panel w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
            style={{ animation: "perizinanDialogIn 180ms cubic-bezier(0.22, 1, 0.36, 1) both" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                  <CheckCircle2 size={20} />
                </div>

                <div>
                  <h3
                    id="konfirmasi-timeline-title"
                    className="text-sm font-semibold text-slate-800"
                  >
                    Konfirmasi Perubahan
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Apakah Anda yakin ingin menyimpan perubahan
                    timeline dan anggaran ini?
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                aria-label="Tutup konfirmasi"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-lg bg-slate-50 p-3">
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Jenis izin
                </span>

                <strong className="text-right text-xs text-slate-800">
                  {izin.jenisIzin}
                </strong>
              </div>

              <div className="flex items-start justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Tanggal mulai
                </span>

                <strong className="text-right text-xs text-slate-800">
                  {formatTanggal(parseTanggal(draftTanggalMulai))}
                </strong>
              </div>

              <div className="flex items-start justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Estimasi selesai
                </span>

                <strong className="text-right text-xs text-slate-800">
                  {formatTanggal(ringkasan.estimasiSelesai)}
                </strong>
              </div>

              <div className="flex items-start justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Total durasi
                </span>

                <strong className="text-right text-xs text-slate-800">
                  {formatAngka(ringkasan.totalDurasi)} hari
                </strong>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Periksa Kembali
              </button>

              <button
                type="button"
                onClick={konfirmasiSimpan}
                className="rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Ya, Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// =====================================
// KOMPONEN PENDUKUNG
// =====================================

function EmptyState({ title, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
      <CalendarDays className="mx-auto mb-3 h-9 w-9 text-slate-300" />

      <p className="text-sm font-semibold text-slate-700">
        {title}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

function SummaryItem({ icon, label, value }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="truncate text-[10px] text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}

function BudgetItem({ label, value, color = "text-slate-800" }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[10px] text-slate-400">
        {label}
      </p>

      <p className={`mt-1 truncate text-xs font-semibold ${color}`}>
        {formatRupiah(value)}
      </p>
    </div>
  );
}

function InputLabel({ children }) {
  return (
    <p className="mb-1 truncate text-[9px] font-medium text-slate-400">
      {children}
    </p>
  );
}

function TableHead({ children, className = "" }) {
  return (
    <th
      className={`whitespace-nowrap px-2 py-2.5 text-[10px] font-semibold text-slate-500 ${className}`}
    >
      {children}
    </th>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-semibold ${status.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
      {status.label}
    </span>
  );
}

function CompactInput({ value, suffix, currency = false, onChange }) {
  const [displayValue, setDisplayValue] = useState(
    () => formatInputAngka(value)
  );

  useEffect(() => {
    setDisplayValue(formatInputAngka(value));
  }, [value]);

  const handleChange = (event) => {
    const raw = event.target.value.replace(/\D/g, "");

    setDisplayValue(formatInputAngka(raw));
    onChange?.(raw === "" ? "" : Number(raw));
  };

  return (
    <div className="flex h-8 min-w-0 items-center rounded-md border border-slate-200 bg-white px-2 transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
      {currency && (
        <span className="mr-1 shrink-0 text-[10px] text-slate-400">
          Rp
        </span>
      )}

      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={displayValue}
        onChange={handleChange}
        className="w-full min-w-0 bg-transparent text-[11px] font-medium text-slate-700 outline-none"
      />

      {suffix && (
        <span className="ml-1 shrink-0 whitespace-nowrap text-[9px] text-slate-400">
          {suffix}
        </span>
      )}
    </div>
  );
}
