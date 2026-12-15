
import ImportBidangExcelDialog from "../pharser-excel/ImportBidangExcelDialog";

export default function ImportDataBidangExcel({
  data = [],
  onChange,
}) {
  return (
    <ImportBidangExcelDialog
      data={data}
      onChange={onChange}
      sheetName="Pengadaan Tanah"
      nominalField="NominalGanti"
      sertiDefault="Belum diproses"
      title="Pengadaan Tanah"
    />
  );
}
