import { useState } from 'react';
import { CopyIcon, PrinterIcon, CheckIcon } from './ToolIcons';

function canvasToBlob(canvas, type = 'image/png', quality = 0.95) {
  return new Promise((resolve) => {
    if (!canvas) {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

function triggerBlobDownload(blob, filename) {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Copies the rendered canvas image to the system clipboard.
 * Must be called synchronously inside a click handler so Safari/WebKit
 * preserves the user-gesture token for `navigator.clipboard.write`.
 */
export async function copyCanvasImage(getCanvasOrCanvas, filename = 'statement.jpg') {
  const resolveCanvas = () => (typeof getCanvasOrCanvas === 'function' ? getCanvasOrCanvas() : getCanvasOrCanvas);

  if (navigator.clipboard?.write && typeof window.ClipboardItem !== 'undefined') {
    try {
      const pngPromise = Promise.resolve().then(async () => {
        const canvas = await resolveCanvas();
        const blob = await canvasToBlob(canvas, 'image/png');
        if (!blob) throw new Error('Canvas blob failed');
        return blob;
      });
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': pngPromise })]);
      return 'copied';
    } catch {
      // Fall through to JPEG download fallback
    }
  }

  const canvas = await resolveCanvas();
  const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', 0.95);
  if (jpegBlob) {
    triggerBlobDownload(jpegBlob, filename);
    return 'downloaded';
  }
  return false;
}

export async function downloadCanvasJpeg(getCanvasOrCanvas, filename = 'statement.jpg') {
  const canvas = typeof getCanvasOrCanvas === 'function' ? await getCanvasOrCanvas() : getCanvasOrCanvas;
  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.95);
  if (blob) triggerBlobDownload(blob, filename);
  return blob;
}

export async function shareCanvasJpeg({ getCanvas, filename, title, text }) {
  const canvas = typeof getCanvas === 'function' ? await getCanvas() : getCanvas;
  const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', 0.95);
  if (jpegBlob && navigator.share && typeof File !== 'undefined') {
    const file = new File([jpegBlob], filename, { type: 'image/jpeg' });
    if (!navigator.canShare || navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title, text });
        return true;
      } catch (err) {
        if (err?.name === 'AbortError') return true;
      }
    }
  }
  return false;
}

export function renderSimpleStatementCanvas({ title, subtitle, date, rows, totalLabel, totalValue }) {
  const w = 960;
  const rowH = 42;
  const h = Math.max(760, 420 + rows.length * rowH);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(title, 60, 74);

  if (subtitle) {
    ctx.fillStyle = '#475569';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, 60, 100);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(`Date: ${date}`, w - 60, 74);
  ctx.textAlign = 'left';

  const drawDashed = (yPos) => {
    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(60, yPos);
    ctx.lineTo(w - 60, yPos);
    ctx.stroke();
    ctx.restore();
  };

  drawDashed(130);

  let y = 175;
  rows.forEach((row) => {
    ctx.fillStyle = row.highlight ? '#7C3AED' : '#475569';
    ctx.font = `${row.highlight ? 'bold ' : ''}16px system-ui, -apple-system, sans-serif`;
    ctx.fillText(row.label, 60, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.highlight ? '#7C3AED' : '#0f172a';
    ctx.font = 'bold 16px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(row.value, w - 60, y);
    ctx.textAlign = 'left';

    drawDashed(y + 14);
    y += rowH;
  });

  y += 20;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(totalLabel.toUpperCase(), 60, y + 12);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#7C3AED';
  ctx.font = 'bold 24px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(totalValue, w - 60, y + 12);
  ctx.textAlign = 'left';

  drawDashed(y + 34);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px system-ui, -apple-system, sans-serif';
  ctx.fillText('Generated with Invio • https://invio.timrio.com', w - 60, h - 32);
  ctx.textAlign = 'left';

  return canvas;
}

export function ToolActionFooter({
  totalLabel,
  totalValue,
  totalSub = null,
  shareTitle,
  shareText,
  renderCanvas,
  filePrefix = 'invio-statement',
}) {
  const [copyStatus, setCopyStatus] = useState('');
  const [sendMenuOpen, setSendMenuOpen] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const filename = `${filePrefix}-${today}.jpg`;

  const handleCopy = () => {
    void copyCanvasImage(renderCanvas, filename).then((res) => {
      if (res) {
        setCopyStatus(res === 'downloaded' ? 'Saved' : 'Copied');
        setTimeout(() => setCopyStatus(''), 2000);
      }
    });
  };

  const handleSendClick = () => {
    setSendMenuOpen((v) => !v);
  };

  const handleShareImage = async () => {
    const shared = await shareCanvasJpeg({
      getCanvas: renderCanvas,
      filename,
      title: shareTitle,
      text: shareText,
    });
    if (!shared) {
      await downloadCanvasJpeg(renderCanvas, filename);
    }
    setSendMenuOpen(false);
  };

  return (
    <div className="shrink-0 p-4 border-t border-slate-100 bg-white no-print">
      <div className="p-3.5 bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl mb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-900 block font-mono">
            {totalLabel}
          </span>
          <span className="text-2xl font-black text-[#7C3AED] font-heading leading-tight tabular-nums">
            {totalValue}
          </span>
          {totalSub}
        </div>
      </div>

      {sendMenuOpen && (
        <div className="mb-2.5 p-2 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={handleShareImage}
            className="w-full py-1.5 px-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold text-center transition-colors cursor-pointer"
          >
            Share / Send JPEG Image
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              void copyCanvasImage(renderCanvas, filename);
              setSendMenuOpen(false);
            }}
            className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold text-center transition-colors"
          >
            WhatsApp (Copies Image)
          </a>
          <a
            href={`mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareText)}`}
            onClick={() => {
              void downloadCanvasJpeg(renderCanvas, filename);
              setSendMenuOpen(false);
            }}
            className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold text-center transition-colors"
          >
            Email (+JPEG)
          </a>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="py-2.5 px-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1 cursor-pointer"
        >
          {copyStatus ? <CheckIcon /> : <CopyIcon />}
          <span>{copyStatus || 'Copy'}</span>
        </button>
        <button
          type="button"
          onClick={handleSendClick}
          className="py-2.5 px-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1 cursor-pointer"
        >
          <span>Send</span>
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="py-2.5 px-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1 cursor-pointer"
        >
          <PrinterIcon />
          <span>Print A4</span>
        </button>
      </div>
    </div>
  );
}

export function A4StatementPrintSheet({ title, subtitle, date, rows, totalLabel, totalValue }) {
  return (
    <article className="hidden print:block printable-a4-target" aria-label={title}>
      <style>{`
        @page {
          size: A4 portrait;
          margin: 10mm;
        }
      `}</style>
      <div className="w-full min-h-[1040px] flex flex-col justify-between text-slate-900 bg-white">
        <div>
          <header className="a4-print-header flex items-start justify-between gap-6 pb-4 mb-5 border-b border-dashed border-slate-300">
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h1>
              {subtitle && <p className="text-xs text-slate-600 mt-1">{subtitle}</p>}
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-600">
                Date: <strong className="font-mono text-slate-900">{date}</strong>
              </div>
            </div>
          </header>

          <table className="w-full text-xs border-collapse mb-6">
            <thead>
              <tr className="border-y border-dashed border-slate-300 text-slate-600">
                <th className="py-2 px-1 text-left text-[10px] font-bold uppercase">DESCRIPTION</th>
                <th className="py-2 px-1 text-right text-[10px] font-bold uppercase">AMOUNT / VALUE</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx} className="border-b border-dashed border-slate-300 text-slate-900">
                  <td className={`py-2.5 px-1 ${row.highlight ? 'font-bold' : ''}`}>{row.label}</td>
                  <td className="py-2.5 px-1 text-right font-mono font-bold">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <section className="grid grid-cols-12 gap-6 mb-6 pb-4 border-b border-dashed border-slate-300">
            <div className="col-span-6" />
            <div className="col-span-6 flex justify-between items-center pt-2 text-sm font-bold text-slate-900">
              <span>{totalLabel.toUpperCase()}</span>
              <strong className="font-mono text-base">{totalValue}</strong>
            </div>
          </section>
        </div>

        <footer className="pt-4 pb-2 flex justify-end items-center text-[10px] text-slate-500">
          <span>Generated with <strong>Invio</strong> • https://invio.timrio.com</span>
        </footer>
      </div>
    </article>
  );
}
