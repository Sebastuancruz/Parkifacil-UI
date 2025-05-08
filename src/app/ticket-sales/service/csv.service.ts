import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CsvService {

constructor() { }

exportToCsv(data: any[], filename: string): void {
  if (!data || !data.length) {
    return;
  }

  const headers = Object.keys(data[0]);

  const csvRows = [];
  csvRows.push(headers.join(','));

  for (const row of data) {
    const values = headers.map(header => {
      let cellValue = row[header] === null || row[header] === undefined ? '' : row[header];
      
      if ((header === 'monto' || header === 'total') && cellValue !== '') {
      
        const formatter = new Intl.NumberFormat('es-MX', {
          style: 'currency',
          currency: 'MXN',
          minimumFractionDigits: 2
        });
        cellValue = formatter.format(Number(cellValue));
      }
      
      return `"${cellValue.toString().replace(/"/g, '""')}"`;
    });
    csvRows.push(values.join(','));
  }

  const csvString = csvRows.join('\n');

  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });

  const link = document.createElement('a');

  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);
}
    
}
