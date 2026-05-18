"use client"
import React, { useState } from 'react';
import ExportPreviewModal from './ExportPreviewModal';

export default function ExportPdfButton({ goals, userName, quarterLabel }: { goals: any[]; userName?: string; quarterLabel?: string }) {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <>
      <button onClick={() => setPreviewOpen(true)} className="px-4 py-2 bg-orange-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-orange-600">
        Preview
      </button>
      {previewOpen && (
        <ExportPreviewModal
          goals={goals}
          userName={userName}
          quarterLabel={quarterLabel}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </>
  );
}
