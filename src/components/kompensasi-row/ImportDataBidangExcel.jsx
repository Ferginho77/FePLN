
import ImportBidangExcelDialog from "../pharser-excel/ImportBidangExcelDialog";

export default function ImportDataBidangExcel({
  data = [],
  onChange,
}) {
  return (
    <ImportBidangExcelDialog
      data={data}
      onChange={onChange}
      sheetName="Kompensasi ROW"
      nominalField="NominalKompensasi"
      sertiDefault="Belum Sertifikasi"
      title="Kompensasi ROW"
    />
  );
}
