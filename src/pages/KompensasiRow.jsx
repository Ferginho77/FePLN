
import { useState } from "react";

import ProjectSelector from "../components/kompensasi-row/navigasi/ProjectSelector";
import ProjectOverview from "../components/kompensasi-row/navigasi/ProjectOverview";
import ProgressOverview from "../components/kompensasi-row/navigasi/ProgressOverview";
import StageProgress from "../components/kompensasi-row/navigasi/StageProgress";
import PengadaanTabs from "../components/kompensasi-row/navigasi/PengadaanTabs";

import DataBidang from "../components/kompensasi-row/DataBidang";

import { dataDumyProyek } from "../data-dumy/datadumyproyek";
import { dataDumyKompensasiROW } from "../data-dumy/datadumykompensasirow";

const EMPTY_PROJECT_DATA = {
  pengaturan: {
    targetHa: 0,
    pic: "",
    tanggalMulai: null,
    targetSelesai: null,
  },
  activeStage: 1,
  tahapan: [],
  bidang: [],
  riwayat: [],
};

export default function KompensasiRow() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTab, setActiveTab] = useState("bidang");

  // Menyimpan data ROW secara terpisah untuk setiap proyek.
  const [dataPerProyek, setDataPerProyek] = useState(
    dataDumyKompensasiROW
  );

  const rowData = selectedProject
    ? dataPerProyek[selectedProject.ProyekId] || EMPTY_PROJECT_DATA
    : EMPTY_PROJECT_DATA;

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    setActiveTab("bidang");
  };

  const handleChangeProject = () => {
    setSelectedProject(null);
    setActiveTab("bidang");
  };

  const handleChangeBidang = (nextBidang) => {
    if (!selectedProject) return;

    setDataPerProyek((current) => ({
      ...current,
      [selectedProject.ProyekId]: {
        ...(current[selectedProject.ProyekId] || EMPTY_PROJECT_DATA),
        bidang: nextBidang,
      },
    }));
  };

  const handleChangeRowData = (field, value) => {
    if (!selectedProject) return;

    setDataPerProyek((current) => ({
      ...current,
      [selectedProject.ProyekId]: {
        ...(current[selectedProject.ProyekId] || EMPTY_PROJECT_DATA),
        [field]: value,
      },
    }));
  };

  const jumlahEviden = (rowData.tahapan || []).reduce(
    (total, tahap) => total + (tahap.eviden?.length || 0),
    0
  );

  return (
    <div className="space-y-6 pb-12">
      {!selectedProject ? (
        <ProjectSelector
          projects={dataDumyProyek}
          loading={false}
          error=""
          onSelect={handleSelectProject}
        />
      ) : (
        <>
          <ProjectOverview
            project={selectedProject}
            onChangeProject={handleChangeProject}
          />

          <ProgressOverview data={rowData} />

          <StageProgress tahapan={rowData.tahapan || []} />

          <PengadaanTabs
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            counts={{
              bidang: rowData.bidang?.length || 0,
              eviden: jumlahEviden,
            }}
          />

          {activeTab === "bidang" && (
            <DataBidang
              data={rowData.bidang || []}
              onChange={handleChangeBidang}
            />
          )}

          {activeTab === "eviden" && (
            <ComingSoon
              title="Eviden Kompensasi ROW"
              description="Pengelolaan eviden per tahapan akan diintegrasikan pada tahap berikutnya."
            />
          )}

          {activeTab === "timeline" && (
            <ComingSoon
              title="Timeline Kompensasi ROW"
              description="Pengelolaan jadwal dan anggaran 21 tahapan ROW akan diintegrasikan berikutnya."
            />
          )}

          {activeTab === "update" && (
            <ComingSoon
              title="Update Mingguan Kompensasi ROW"
              description="Form update mingguan dan riwayat aktivitas akan diintegrasikan berikutnya."
            />
          )}

          {activeTab === "edit" && (
            <ComingSoon
              title="Pengaturan Kompensasi ROW"
              description="Pengaturan target dan informasi penanggung jawab proyek akan diintegrasikan berikutnya."
            />
          )}
        </>
      )}
    </div>
  );
}

function ComingSoon({ title, description }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-5 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0875D1]">
        <span className="text-lg">⌛</span>
      </div>
      <h3 className="text-sm font-semibold text-slate-800">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
        {description}
      </p>
    </div>
  );
}
