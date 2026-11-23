
export default function ProgressOverview({ data }) {
  const bidang = data?.bidang || [];
  const pengaturan = data?.pengaturan || {};

  const targetHa = Number(pengaturan.targetHa) || 0;

  const totalBidang = bidang.length;

  const bidangBebas = bidang.filter(
    (item) => item.Status === "Bebas",
  );

  const bidangSepakat = bidang.filter(
    (item) => item.Status === "Sepakat",
  );

  const bidangBelumSepakat = bidang.filter(
    (item) => item.Status === "Belum Sepakat",
  );

  const totalLuasBebas = bidangBebas.reduce(
    (total, item) => total + (Number(item.Luas) || 0),
    0,
  );

  const capaianHa = totalLuasBebas / 10000;

  const persentaseCapaian =
    targetHa > 0 ? Math.min((capaianHa / targetHa) * 100, 100) : 0;

  const formatHa = (value) =>
    value.toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    });

  const formatPersen = (value) =>
    value.toLocaleString("id-ID", {
      maximumFractionDigits: 1,
    });

  const cards = [
    {
      label: "Target Pengadaan",
      value: `${formatHa(targetHa)} Ha`,
      description: "Target luas tanah",
      accent: "bg-blue-500",
    },
    {
      label: "Tanah Sudah Bebas",
      value: `${formatHa(capaianHa)} Ha`,
      description: `${bidangBebas.length} bidang berstatus Bebas`,
      accent: "bg-emerald-500",
    },
    {
      label: "Capaian Pengadaan",
      value: `${formatPersen(persentaseCapaian)}%`,
      description: "Realisasi terhadap target luas",
      accent: "bg-cyan-500",
    },
    {
      label: "Total Bidang",
      value: totalBidang.toLocaleString("id-ID"),
      description: "Seluruh bidang terdata",
      accent: "bg-violet-500",
    },
  ];

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article
            key={card.label}
            className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4"
          >
            <div
              className={`absolute left-0 top-0 h-full w-1 ${card.accent}`}
            />

            <p className="text-xs font-medium text-slate-500">
              {card.label}
            </p>

            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
              {card.value}
            </p>

            <p className="mt-1 text-[11px] text-slate-500">
              {card.description}
            </p>
          </article>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Status Pembebasan Bidang
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Rekap berdasarkan status setiap bidang tanah
            </p>
          </div>

          <span className="text-xs font-medium text-slate-500">
            {totalBidang} bidang
          </span>
        </div>

        <div className="mb-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          {totalBidang > 0 && (
            <>
              <div
                className="bg-emerald-500 transition-all"
                style={{
                  width: `${(bidangBebas.length / totalBidang) * 100}%`,
                }}
              />
              <div
                className="bg-amber-400 transition-all"
                style={{
                  width: `${(bidangSepakat.length / totalBidang) * 100}%`,
                }}
              />
              <div
                className="bg-rose-400 transition-all"
                style={{
                  width: `${(bidangBelumSepakat.length / totalBidang) * 100}%`,
                }}
              />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatusItem
            label="Bebas"
            count={bidangBebas.length}
            color="bg-emerald-500"
          />
          <StatusItem
            label="Sepakat"
            count={bidangSepakat.length}
            color="bg-amber-400"
          />
          <StatusItem
            label="Belum Sepakat"
            count={bidangBelumSepakat.length}
            color="bg-rose-400"
          />
        </div>
      </div>
    </section>
  );
}

function StatusItem({ label, count, color }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />

      <span className="text-xs text-slate-600">{label}</span>

      <span className="ml-auto text-sm font-semibold tabular-nums text-slate-800">
        {count}
      </span>
    </div>
  );
}
