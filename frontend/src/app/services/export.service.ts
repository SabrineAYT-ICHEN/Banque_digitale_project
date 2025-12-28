import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ExportService {
  private readonly CSV_SEPARATOR = ';';

  exportToCSV<T extends Record<string, any>>(
    data: T[],
    filename: string,
    headers?: { [key: string]: string }
  ): void {
    if (!data || data.length === 0) {
      alert('Aucune donnée à exporter');
      return;
    }

    let keys: string[];
    
    if (headers) {
      keys = Object.keys(headers);
    } else {
      const allKeys = new Set<string>();
      data.forEach(item => {
        Object.keys(item).forEach(key => allKeys.add(key));
      });
      keys = Array.from(allKeys);
    }

    const csvHeaders: string[] = [];
    keys.forEach(key => {
      const header = headers && headers[key] ? headers[key] : this.formatHeader(key);
      csvHeaders.push(this.escapeCSV(header));
    });

    const csvRows = data.map(item => {
      return keys.map(key => {
        const value = this.getNestedValue(item, key);
        return this.escapeCSV(value);
      });
    });

    const csvContent = [
      csvHeaders.join(this.CSV_SEPARATOR),
      ...csvRows.map(row => row.join(this.CSV_SEPARATOR))
    ].join('\r\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { 
      type: 'text/csv;charset=utf-8;header=present'
    });

    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${this.getFormattedDate()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  private getNestedValue(obj: any, path: string): any {
    if (!path.includes('.')) {
      return obj[path] ?? '';
    }
    
    const parts = path.split('.');
    let value = obj;
    for (const part of parts) {
      if (value && typeof value === 'object') {
        value = value[part];
      } else {
        return '';
      }
    }
    return value ?? '';
  }

  private formatHeader(key: string): string {
    return key
      .replace(/\./g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }

  private escapeCSV(value: any): string {
    if (value === null || value === undefined) {
      return '';
    }

    const stringValue = String(value);
    
    if (stringValue.includes(this.CSV_SEPARATOR) || stringValue.includes(',') || 
        stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    
    return stringValue;
  }

  private getFormattedDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}${month}${day}_${hours}${minutes}`;
  }
}

