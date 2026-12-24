import writeXlsxFile, { type SheetData } from 'write-excel-file'
import { exportRows, type Trip } from './trips'

export function workbookRows(trips: Trip[]): SheetData {
  return exportRows(trips).map((row, index) => row.map(value => {
    if (typeof value === 'number') {
      return { type: Number, value, format: '"Rp"#,##0;[Red]-"Rp"#,##0' }
    }
    if (!index) {
      return { type: String, value, fontWeight: 'bold', backgroundColor: '#102139', color: '#FFFFFF' }
    }
    return value === '' ? null : { type: String, value }
  }))
}

export function downloadExcel(trips: Trip[], fileName: string) {
  return writeXlsxFile(workbookRows(trips), {
    fileName,
    sheet: 'Rit dan Uang Jalan',
    stickyRowsCount: 1,
    columns: [15,22,22,18,22,14,19,26,19,19,20,22,34,19,21,19,38].map(width => ({ width })),
  })
}
