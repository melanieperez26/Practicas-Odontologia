import * as ExcelJS from 'exceljs';
import { readFirstWorksheetRows } from './excel';

const createWorkbookBuffer = async (rows: unknown[][]): Promise<Buffer> => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Datos');
  rows.forEach((row) => worksheet.addRow(row));
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};

describe('readFirstWorksheetRows', () => {
  it('rejects workbooks with too many data rows', async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Datos');
    worksheet.addRow(['codigo']);
    worksheet.getRow(10_002).getCell(1).value = 'dato';

    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());

    await expect(readFirstWorksheetRows(buffer)).rejects.toThrow(
      'El archivo no puede superar 10000 filas de datos',
    );
  });

  it('rejects workbooks with too many columns', async () => {
    const headers = Array.from({ length: 51 }, (_, index) => `columna${index + 1}`);
    const buffer = await createWorkbookBuffer([headers]);

    await expect(readFirstWorksheetRows(buffer)).rejects.toThrow(
      'El archivo no puede superar 50 columnas',
    );
  });
});
