import * as ExcelJS from 'exceljs';

export type ExcelRow = Record<string, string>;

const MAX_EXCEL_ROWS = 10_000;
const MAX_EXCEL_COLUMNS = 50;

export async function readFirstWorksheetRows(buffer: Buffer): Promise<ExcelRow[]> {
  const workbook = new ExcelJS.Workbook();

  try {
    const arrayBuffer = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength,
    ) as ArrayBuffer;
    await workbook.xlsx.load(arrayBuffer);
  } catch {
    throw new Error(
      'No se pudo leer el archivo. Asegúrese de subir un archivo Excel (.xlsx o .xls).',
    );
  }

  const worksheet = workbook.worksheets[0];

  if (!worksheet) {
    throw new Error('El archivo Excel no contiene hojas de datos');
  }

  const headerRow = worksheet.getRow(1);
  if (worksheet.rowCount > MAX_EXCEL_ROWS + 1) {
    throw new Error(`El archivo no puede superar ${MAX_EXCEL_ROWS} filas de datos`);
  }
  if (headerRow.cellCount > MAX_EXCEL_COLUMNS) {
    throw new Error(`El archivo no puede superar ${MAX_EXCEL_COLUMNS} columnas`);
  }

  const rows: ExcelRow[] = [];

  for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
    const row = worksheet.getRow(rowNumber);
    if (row.actualCellCount === 0) {
      continue;
    }

    const record: ExcelRow = {};
    let hasData = false;

    for (let columnNumber = 1; columnNumber <= headerRow.cellCount; columnNumber++) {
      const header = headerRow.getCell(columnNumber).text.trim();
      const value = row.getCell(columnNumber).text.trim();

      if (!header || !value) {
        continue;
      }

      record[header] = value;
      hasData = true;
    }

    if (hasData) {
      rows.push(record);
    }
  }

  return rows;
}
