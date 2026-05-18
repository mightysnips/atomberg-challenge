"use client"
import React, { useState } from 'react';

export default function ExportPreviewModal({
  goals,
  onClose,
  userName = '',
  quarterLabel = '',
}: {
  goals: any[];
  onClose: () => void;
  userName?: string;
  quarterLabel?: string;
}) {
  const [headerText, setHeaderText] = useState('Quarter Summary - AtomQuest');
  const [footerText, setFooterText] = useState('Confidential');
  const [includePageNumbers, setIncludePageNumbers] = useState(true);
  const [busy, setBusy] = useState(false);

  const renderTemplate = (t: string) =>
    t
      .replace(/{date}/g, new Date().toLocaleDateString())
      .replace(/{user}/g, userName || '')
      .replace(/{quarter}/g, quarterLabel || '');

  const handleDownload = async () => {
    setBusy(true);
    try {
      const escapeXml = (value: string) =>
        value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&apos;');

      const rows = [
        [renderTemplate(headerText)],
        [renderTemplate(`Generated for {user} • {quarter}`)],
        [''],
        ['Goal', 'Area', 'Status', 'Weight', 'Target', 'Actual', 'Progress', 'Shared'],
        ...goals.map((goal, index) => [
          goal.title || `Goal ${index + 1}`,
          goal.area || 'N/A',
          goal.status || 'N/A',
          String(goal.weight ?? 0),
          String(goal.target_val ?? 'N/A'),
          String(goal.actual_val ?? 'N/A'),
          `${Math.min(Math.round(((goal.actual_val || 0) / (goal.target_val || 1)) * 100), 100)}%`,
          goal.isShared ? 'Yes' : 'No',
        ]),
        [''],
        [renderTemplate(footerText)],
      ];

      if (includePageNumbers) {
        rows.push([''], ['Total goals', String(goals.length)]);
      }

      const xmlHeader = `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n`;
      const workbookStart = `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">`;
      const worksheetStart = `<Worksheet ss:Name="Goals">`;
      const tableStart = `<Table>`;
      const tableEnd = `</Table>`;
      const worksheetEnd = `</Worksheet>`;
      const workbookEnd = `</Workbook>`;

      const xmlRows = rows
        .map((cells) =>
          `<Row>${cells
            .map((cell) => {
              const value = cell ?? '';
              const type = /^\d+$/.test(value) ? 'Number' : 'String';
              return `<Cell><Data ss:Type="${type}">${escapeXml(value)}</Data></Cell>`;
            })
            .join('')}</Row>`
        )
        .join('');

      const xml = `${xmlHeader}${workbookStart}${worksheetStart}${tableStart}${xmlRows}${tableEnd}${worksheetEnd}${workbookEnd}`;
      const blob = new Blob([xml], { type: 'application/vnd.ms-excel' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `atomquest-goals-${new Date().toISOString().slice(0, 10)}.xls`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed', err);
      alert('Download failed. See console for details.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative max-w-4xl w-full bg-[#071027] rounded-2xl border border-white/10 overflow-hidden p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white font-black">Export Preview</h3>
          <div className="flex items-center gap-3">
            <button onClick={handleDownload} disabled={busy} className="px-3 py-1 bg-orange-500 text-white rounded-md text-xs font-bold">{busy ? 'Preparing...' : 'Download Excel'}</button>
            <button onClick={onClose} className="px-3 py-1 bg-white/5 text-slate-300 rounded-md text-xs">Close</button>
          </div>
        </div>

        <div className="mb-3 grid grid-cols-1 md:grid-cols-3 gap-3">
          <input value={headerText} onChange={(e) => setHeaderText(e.target.value)} placeholder="Header text" className="col-span-2 p-2 rounded-md bg-[#061126] border border-white/10 text-white text-sm" />
          <div className="flex items-center gap-2">
            <input id="page-num" type="checkbox" checked={includePageNumbers} onChange={(e) => setIncludePageNumbers(e.target.checked)} />
            <label htmlFor="page-num" className="text-sm text-slate-300">Page numbers</label>
          </div>
          <input value={footerText} onChange={(e) => setFooterText(e.target.value)} placeholder="Footer text" className="col-span-3 p-2 rounded-md bg-[#061126] border border-white/10 text-white text-sm" />
        </div>

        <div className="overflow-auto max-h-[60vh] bg-[#061126] p-4 rounded-lg text-slate-100">
          <p className="text-sm text-slate-400 mb-4">This export preview is a summary table of the current goals. The Excel file will include your custom header/footer with dynamic tokens.</p>
          <div className="space-y-3">
            {goals.map((goal, index) => (
              <div key={goal.id ?? index} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-orange-400">Goal {index + 1}</p>
                    <h4 className="text-lg font-bold text-white">{goal.title || 'Untitled goal'}</h4>
                  </div>
                  <span className="text-xs uppercase tracking-[0.2em] text-slate-400">{goal.status || 'Unknown'}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-slate-300 text-sm">
                  <div><span className="font-bold text-white">Area:</span> {goal.area || 'N/A'}</div>
                  <div><span className="font-bold text-white">Weight:</span> {goal.weight ?? 0}%</div>
                  <div><span className="font-bold text-white">Target:</span> {goal.target_val ?? 'N/A'}</div>
                  <div><span className="font-bold text-white">Actual:</span> {goal.actual_val ?? 'N/A'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
