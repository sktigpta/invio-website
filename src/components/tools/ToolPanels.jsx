import { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CopyIcon, PrinterIcon, CheckIcon } from './ToolIcons';
import { formatINR, formatGBP, formatAED, formatUSD } from './toolFormatters';
import {
  ToolActionFooter,
  A4StatementPrintSheet,
  renderSimpleStatementCanvas,
  copyCanvasImage,
  downloadCanvasJpeg,
  shareCanvasJpeg,
} from './ToolStatementActions';

export function SlipPrintHeader({ title, refPrefix = 'INV', subtitle = '' }) {
  const [stamp, setStamp] = useState({
    date: 'Ready to Print',
    time: '',
    ref: `${refPrefix}-PREVIEW`,
  });

  useEffect(() => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    setStamp({
      date: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      ref: `${refPrefix}-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`,
    });
  }, [refPrefix]);

  return (
    <div className="hidden print:block pb-2 mb-2 text-center font-mono">
      {/* Centered Business Header */}
      <div className="text-base font-black tracking-widest uppercase text-slate-900 leading-tight">INVIO</div>
      <div className="text-[9px] text-slate-600 font-medium tracking-wide">Free Offline Invoicing &amp; Billing</div>
      
      {/* Title */}
      <div className="text-[11px] font-black uppercase tracking-wider text-slate-900 mt-2 py-1 px-2 border-y border-dashed border-slate-900 inline-block w-full">
        {title}
      </div>
      {subtitle && <div className="text-[9.5px] text-slate-700 font-bold mt-1 uppercase">{subtitle}</div>}
      
      {/* Columnar Meta Info */}
      <div className="flex flex-col gap-1 text-[9.5px] text-slate-800 mt-2 pt-2 border-t border-dashed border-slate-400 font-mono text-left">
        <div className="flex justify-between items-center">
          <span className="text-slate-600">SLIP NO:</span>
          <span className="font-bold text-slate-900">#{stamp.ref}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600">DATE:</span>
          <span className="font-bold text-slate-900">{stamp.date}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600">TIME:</span>
          <span className="font-bold text-slate-900">{stamp.time}</span>
        </div>
      </div>
      <div className="border-b border-dashed border-slate-900 my-2" />
    </div>
  );
}

export function SlipPrintFooter() {
  return (
    <div className="hidden print:block text-center text-[9px] text-slate-700 pt-2 border-t border-dashed border-slate-900 mt-2 font-mono">
      <div className="font-black text-slate-900 uppercase tracking-widest mb-0.5 text-[9.5px]">*** THANK YOU ***</div>
      <div className="text-slate-700">Generated with <strong>Invio</strong> by Timrio</div>
      <div className="text-[8.5px] text-slate-500 mt-0.5">https://invio.timrio.com</div>
    </div>
  );
}

/* =========================================================
   1. INDIA GST CALCULATOR
========================================================= */
export function IndiaGstTool() {
  const [rate, setRate] = useState(18);
  const [mode, setMode] = useState('exclusive');
  const [amount, setAmount] = useState('');
  const [supply, setSupply] = useState('intra');
  const [copied, setCopied] = useState(false);

  const parsed = Math.max(0, parseFloat(amount) || 0);
  const gstRate = (parseFloat(rate) || 0) / 100;

  const results = useMemo(() => {
    if (mode === 'exclusive') {
      const base = parsed;
      const tax = base * gstRate;
      const gross = base + tax;
      const cgst = supply === 'intra' || supply === 'utgst' ? tax / 2 : 0;
      const sgst = supply === 'intra' ? tax / 2 : 0;
      const utgst = supply === 'utgst' ? tax / 2 : 0;
      const igst = supply === 'inter' ? tax : 0;
      return { base, tax, gross, cgst, sgst, utgst, igst };
    } else {
      const gross = parsed;
      const base = gstRate > 0 ? gross / (1 + gstRate) : gross;
      const tax = gross - base;
      const cgst = supply === 'intra' || supply === 'utgst' ? tax / 2 : 0;
      const sgst = supply === 'intra' ? tax / 2 : 0;
      const utgst = supply === 'utgst' ? tax / 2 : 0;
      const igst = supply === 'inter' ? tax : 0;
      return { base, tax, gross, cgst, sgst, utgst, igst };
    }
  }, [parsed, gstRate, mode, supply]);

  const copyBreakdown = async () => {
    const text = `GST Invoice Breakdown:\nBase Amount: ${formatINR(results.base)}\nGST (${rate}%): ${formatINR(results.tax)}\nTotal Invoice: ${formatINR(results.gross)}`;
    const success = await copyText(text);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        {/* Fixed End-to-End Tool Header (Column Layout) */}
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">India GST Calculator</h1>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              GSTIN
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Calculate intra-state CGST &amp; SGST, inter-state IGST, and reverse inclusive tax with live math.
          </p>
        </div>

        {/* Scrollable Center Form Section */}
        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* Step 1: Rate Slab on Top */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">1. GST Rate Slab (%)</label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {[0, 3, 5, 12, 18, 28, 40].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRate(s)}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      rate === s ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {s}%
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Calculation Method */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">2. Calculation Method</label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('exclusive')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'exclusive' ? 'bg-white text-[#7C3AED] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  + Exclusive (Add GST on Base)
                </button>
                <button
                  type="button"
                  onClick={() => setMode('inclusive')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'inclusive' ? 'bg-white text-[#7C3AED] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  − Inclusive (Extract GST from MRP)
                </button>
              </div>
            </div>

            {/* Step 3: Amount Input */}
            <div>
              <label htmlFor="in-gst-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
                3. {mode === 'exclusive' ? 'Net Base Amount (₹)' : 'Gross MRP Amount (₹)'}
              </label>
              <input
                id="in-gst-amount"
                type="number"
                min="0"
                placeholder="Enter amount (e.g. 10000)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-colors"
              />
            </div>

            {/* Step 4: Supply Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">4. Supply Type &amp; Tax Split</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSupply('intra')}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                    supply === 'intra' ? 'border-[#7C3AED] bg-purple-50 text-[#7C3AED] font-semibold' : 'border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="block font-bold text-xs">Intra-State</span>
                  <span className="text-[11px] opacity-80">CGST (50%) + SGST (50%)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSupply('inter')}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                    supply === 'inter' ? 'border-[#7C3AED] bg-purple-50 text-[#7C3AED] font-semibold' : 'border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="block font-bold text-xs">Inter-State</span>
                  <span className="text-[11px] opacity-80">IGST (100%)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSupply('utgst')}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                    supply === 'utgst' ? 'border-[#7C3AED] bg-purple-50 text-[#7C3AED] font-semibold' : 'border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="block font-bold text-xs">Union Territory</span>
                  <span className="text-[11px] opacity-80">CGST + UTGST</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Fixed Summary Sidebar */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">GST Invoice Summary</h3>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold">{rate}% GST</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Net Subtotal:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatINR(results.base)}</strong>
            </div>

            {supply === 'intra' ? (
              <>
                <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
                  <span className="font-medium text-slate-500">CGST ({(rate / 2).toFixed(1)}%):</span>
                  <strong className="text-slate-900 font-bold tabular-nums">{formatINR(results.cgst)}</strong>
                </div>
                <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
                  <span className="font-medium text-slate-500">SGST ({(rate / 2).toFixed(1)}%):</span>
                  <strong className="text-slate-900 font-bold tabular-nums">{formatINR(results.sgst)}</strong>
                </div>
              </>
            ) : supply === 'utgst' ? (
              <>
                <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
                  <span className="font-medium text-slate-500">CGST ({(rate / 2).toFixed(1)}%):</span>
                  <strong className="text-slate-900 font-bold tabular-nums">{formatINR(results.cgst)}</strong>
                </div>
                <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
                  <span className="font-medium text-slate-500">UTGST ({(rate / 2).toFixed(1)}%):</span>
                  <strong className="text-slate-900 font-bold tabular-nums">{formatINR(results.utgst)}</strong>
                </div>
              </>
            ) : (
              <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
                <span className="font-medium text-slate-500">IGST ({rate}%):</span>
                <strong className="text-slate-900 font-bold tabular-nums">{formatINR(results.igst)}</strong>
              </div>
            )}

            <div className="flex justify-between text-purple-700 font-bold pt-1.5">
              <span>Total Tax Amount:</span>
              <span className="tabular-nums">{formatINR(results.tax)}</span>
            </div>
          </div>
        </div>

        <ToolActionFooter
          totalLabel="Gross Total"
          totalValue={formatINR(results.gross)}
          shareTitle={`GST Calculation (${rate}% ${supply.toUpperCase()})`}
          shareText={`GST Breakdown (${rate}%):\nBase Amount: ${formatINR(results.base)}\nGST (${rate}%): ${formatINR(results.tax)}\nGross Total: ${formatINR(results.gross)}`}
          filePrefix="invio-gst"
          renderCanvas={() =>
            renderSimpleStatementCanvas({
              title: 'GST TAX STATEMENT',
              subtitle: `${rate}% GST Calculation (${supply.toUpperCase()})`,
              date: new Date().toISOString().slice(0, 10),
              rows: [
                { label: 'Net Subtotal', value: formatINR(results.base) },
                ...(supply === 'intra'
                  ? [
                      { label: `CGST (${(rate / 2).toFixed(1)}%)`, value: formatINR(results.cgst) },
                      { label: `SGST (${(rate / 2).toFixed(1)}%)`, value: formatINR(results.sgst) },
                    ]
                  : supply === 'utgst'
                  ? [
                      { label: `CGST (${(rate / 2).toFixed(1)}%)`, value: formatINR(results.cgst) },
                      { label: `UTGST (${(rate / 2).toFixed(1)}%)`, value: formatINR(results.utgst) },
                    ]
                  : [{ label: `IGST (${rate}%)`, value: formatINR(results.igst) }]),
                { label: 'Total Tax Amount', value: formatINR(results.tax), highlight: true },
              ],
              totalLabel: 'Gross Total',
              totalValue: formatINR(results.gross),
            })
          }
        />
      </aside>

      <A4StatementPrintSheet
        title="GST TAX STATEMENT"
        subtitle={`${rate}% GST Calculation (${supply.toUpperCase()})`}
        date={new Date().toISOString().slice(0, 10)}
        rows={[
          { label: 'Net Subtotal', value: formatINR(results.base) },
          ...(supply === 'intra'
            ? [
                { label: `CGST (${(rate / 2).toFixed(1)}%)`, value: formatINR(results.cgst) },
                { label: `SGST (${(rate / 2).toFixed(1)}%)`, value: formatINR(results.sgst) },
              ]
            : supply === 'utgst'
            ? [
                { label: `CGST (${(rate / 2).toFixed(1)}%)`, value: formatINR(results.cgst) },
                { label: `UTGST (${(rate / 2).toFixed(1)}%)`, value: formatINR(results.utgst) },
              ]
            : [{ label: `IGST (${rate}%)`, value: formatINR(results.igst) }]),
          { label: 'Total Tax Amount', value: formatINR(results.tax), highlight: true },
        ]}
        totalLabel="Gross Total"
        totalValue={formatINR(results.gross)}
      />
    </div>
  );
}

/* =========================================================
   2. INCOME TAX CALCULATOR (INDIA FY 25-26)
========================================================= */
export function IncomeTaxIndiaTool() {
  const [assessmentYear, setAssessmentYear] = useState('2025-26');
  const [income, setIncome] = useState('');
  const [deductions, setDeductions] = useState('');
  const [copied, setCopied] = useState(false);

  const parsedIncome = Math.max(0, parseFloat(income) || 0);
  const parsedDeductions = Math.max(0, parseFloat(deductions) || 0);

  const newRegimeTax = useMemo(() => {
    if (parsedIncome <= 0) return 0;
    const stdDed = assessmentYear === '2025-26' ? 75000 : 50000;
    const taxable = Math.max(0, parsedIncome - stdDed);
    if (taxable <= 700000) return 0;

    let tax = 0;
    if (taxable > 1500000) tax += (taxable - 1500000) * 0.3;
    if (taxable > 1200000) tax += (Math.min(taxable, 1500000) - 1200000) * 0.2;
    if (taxable > 1000000) tax += (Math.min(taxable, 1200000) - 1000000) * 0.15;
    if (taxable > 700000) tax += (Math.min(taxable, 1000000) - 700000) * 0.1;
    if (taxable > 300000) tax += (Math.min(taxable, 700000) - 300000) * 0.05;

    // Section 87A Marginal Relief: tax cannot exceed income exceeding ₹7,00,000
    const excessIncome = taxable - 700000;
    if (tax > excessIncome) {
      tax = excessIncome;
    }

    return tax * 1.04;
  }, [parsedIncome, assessmentYear]);

  const oldRegimeTax = useMemo(() => {
    if (parsedIncome <= 0) return 0;
    const stdDed = 50000;
    const taxable = Math.max(0, parsedIncome - stdDed - parsedDeductions);
    if (taxable <= 500000) return 0;

    let tax = 0;
    if (taxable > 1000000) tax += (taxable - 1000000) * 0.3;
    if (taxable > 500000) tax += (Math.min(taxable, 1000000) - 500000) * 0.2;
    if (taxable > 250000) tax += (Math.min(taxable, 500000) - 250000) * 0.05;

    return tax * 1.04;
  }, [parsedIncome, parsedDeductions]);

  const betterRegime = newRegimeTax <= oldRegimeTax ? 'New Tax Regime' : 'Old Tax Regime';
  const savings = Math.abs(oldRegimeTax - newRegimeTax);
  const bestTax = Math.min(newRegimeTax, oldRegimeTax);

  const copyBreakdown = async () => {
    const text = `Income Tax Comparison (${assessmentYear}):\nGross CTC: ${formatINR(parsedIncome)}\nNew Regime Tax: ${formatINR(newRegimeTax)}\nOld Regime Tax: ${formatINR(oldRegimeTax)}\nRecommended (${betterRegime}): ${formatINR(bestTax)}`;
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        {/* Fixed End-to-End Tool Header (Column Layout) */}
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">Income Tax Calculator</h1>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              FY {assessmentYear}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Compare New vs Old Tax Regime slabs with standard deduction &amp; 4% cess.
          </p>
        </div>

        {/* Scrollable Center Form Section */}
        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* Step 1: Financial Year Slabs */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">1. Financial Year / Budget Slabs</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAssessmentYear('2025-26')}
                  className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    assessmentYear === '2025-26' ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  FY 2025–26 (Latest Budget Slabs)
                </button>
                <button
                  type="button"
                  onClick={() => setAssessmentYear('2024-25')}
                  className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    assessmentYear === '2024-25' ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  FY 2024–25 (Previous FY)
                </button>
              </div>
            </div>

            {/* Step 2: Amount Inputs */}
            <div>
              <label htmlFor="it-annual-ctc" className="block text-xs font-semibold text-slate-700 mb-1.5">2. Annual Gross CTC Salary (₹)</label>
              <input
                id="it-annual-ctc"
                type="number"
                min="0"
                placeholder="Enter gross CTC (e.g. 1200000)"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>

            <div>
              <label htmlFor="it-old-deductions" className="block text-xs font-semibold text-slate-700 mb-1.5">
                3. Old Regime Deductions (80C, 80D, HRA, NPS) (₹)
              </label>
              <input
                id="it-old-deductions"
                type="number"
                min="0"
                placeholder="Enter total deductions (e.g. 150000)"
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
              <span className="text-[11px] text-slate-400 block mt-1">Includes ₹1.5L Sec 80C + Medical Insurance + HRA exemption.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Fixed Summary Sidebar */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Tax Comparison</h3>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold">ANNUAL</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Gross Income:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatINR(parsedIncome)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">New Regime ({assessmentYear === '2025-26' ? '₹75k' : '₹50k'} Std Ded):</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatINR(newRegimeTax)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Old Regime (₹50k + Ded):</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatINR(oldRegimeTax)}</strong>
            </div>
            {parsedIncome > 0 ? (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 mt-1">
                {savings > 0 ? `${betterRegime} saves you ${formatINR(savings)} annually.` : 'Both regimes result in equal tax payable.'}
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-500 mt-1">
                Enter salary to calculate optimal tax liability.
              </div>
            )}
          </div>
        </div>

        <ToolActionFooter
          totalLabel="Lowest Tax Payable"
          totalValue={formatINR(bestTax)}
          shareTitle={`Income Tax Comparison (FY ${assessmentYear})`}
          shareText={`Income Tax (FY ${assessmentYear}):\nGross Income: ${formatINR(parsedIncome)}\nNew Regime: ${formatINR(newRegimeTax)}\nOld Regime: ${formatINR(oldRegimeTax)}\nLowest Tax: ${formatINR(bestTax)}`}
          filePrefix="invio-income-tax"
          renderCanvas={() =>
            renderSimpleStatementCanvas({
              title: 'INCOME TAX ASSESSMENT STATEMENT',
              subtitle: `FY ${assessmentYear} Comparison`,
              date: new Date().toISOString().slice(0, 10),
              rows: [
                { label: 'Gross Income', value: formatINR(parsedIncome) },
                { label: `New Regime (${assessmentYear === '2025-26' ? '₹75k' : '₹50k'} Std Ded)`, value: formatINR(newRegimeTax) },
                { label: 'Old Regime (₹50k + Ded)', value: formatINR(oldRegimeTax) },
              ],
              totalLabel: 'Lowest Tax Payable',
              totalValue: formatINR(bestTax),
            })
          }
        />
      </aside>

      <A4StatementPrintSheet
        title="INCOME TAX ASSESSMENT STATEMENT"
        subtitle={`FY ${assessmentYear} Comparison`}
        date={new Date().toISOString().slice(0, 10)}
        rows={[
          { label: 'Gross Income', value: formatINR(parsedIncome) },
          { label: `New Regime (${assessmentYear === '2025-26' ? '₹75k' : '₹50k'} Std Ded)`, value: formatINR(newRegimeTax) },
          { label: 'Old Regime (₹50k + Ded)', value: formatINR(oldRegimeTax) },
        ]}
        totalLabel="Lowest Tax Payable"
        totalValue={formatINR(bestTax)}
      />
    </div>
  );
}

/* =========================================================
   3. UK VAT CALCULATOR
========================================================= */
export function UkVatTool() {
  const [rate, setRate] = useState(20);
  const [mode, setMode] = useState('exclusive');
  const [amount, setAmount] = useState('');
  const [copied, setCopied] = useState(false);

  const parsed = Math.max(0, parseFloat(amount) || 0);
  const vatRate = (parseFloat(rate) || 0) / 100;

  const results = useMemo(() => {
    if (mode === 'exclusive') {
      const net = parsed;
      const vat = net * vatRate;
      const gross = net + vat;
      return { net, vat, gross };
    } else {
      const gross = parsed;
      const net = vatRate > 0 ? gross / (1 + vatRate) : gross;
      const vat = gross - net;
      return { net, vat, gross };
    }
  }, [parsed, vatRate, mode]);

  const copyBreakdown = async () => {
    const text = `HMRC UK VAT Breakdown:\nNet Price: ${formatGBP(results.net)}\nVAT (${rate}%): ${formatGBP(results.vat)}\nTotal Payable: ${formatGBP(results.gross)}`;
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        {/* Fixed End-to-End Tool Header (Column Layout) */}
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">UK VAT Calculator</h1>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              HMRC UK
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Calculate HMRC Standard 20%, Reduced 5%, and Zero-rated VAT.
          </p>
        </div>

        {/* Scrollable Center Form Section */}
        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* Step 1: VAT Rate Slab */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">1. HMRC VAT Rate Slab</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { r: 20, l: '20% Standard' },
                  { r: 5, l: '5% Reduced' },
                  { r: 0, l: '0% Zero-Rated' },
                ].map((s) => (
                  <button
                    key={s.r}
                    type="button"
                    onClick={() => setRate(s.r)}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      rate === s.r ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {s.l}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Method */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">2. VAT Method</label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('exclusive')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'exclusive' ? 'bg-white text-[#7C3AED] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  + Add VAT (Net to Gross)
                </button>
                <button
                  type="button"
                  onClick={() => setMode('inclusive')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'inclusive' ? 'bg-white text-[#7C3AED] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  − Extract VAT (Gross to Net)
                </button>
              </div>
            </div>

            {/* Step 3: Amount */}
            <div>
              <label htmlFor="uk-vat-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
                3. {mode === 'exclusive' ? 'Net Amount (£)' : 'Gross Amount with VAT (£)'}
              </label>
              <input
                id="uk-vat-amount"
                type="number"
                min="0"
                placeholder="Enter amount (e.g. 1000)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Fixed Summary Sidebar */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">HMRC Summary</h3>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold">VAT {rate}%</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Net Price:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatGBP(results.net)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">VAT ({rate}%):</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatGBP(results.vat)}</strong>
            </div>
          </div>
        </div>

        <ToolActionFooter
          totalLabel="Total Payable (£)"
          totalValue={formatGBP(results.gross)}
          shareTitle={`UK VAT Statement (${rate}%)`}
          shareText={`HMRC UK VAT (${rate}%):\nNet: ${formatGBP(results.net)}\nVAT: ${formatGBP(results.vat)}\nTotal: ${formatGBP(results.gross)}`}
          filePrefix="invio-uk-vat"
          renderCanvas={() =>
            renderSimpleStatementCanvas({
              title: 'HMRC UK VAT STATEMENT',
              subtitle: `HMRC VAT Rate: ${rate}% (${mode.toUpperCase()})`,
              date: new Date().toISOString().slice(0, 10),
              rows: [
                { label: 'Net Price', value: formatGBP(results.net) },
                { label: `VAT (${rate}%)`, value: formatGBP(results.vat), highlight: true },
              ],
              totalLabel: 'Total Payable (£)',
              totalValue: formatGBP(results.gross),
            })
          }
        />
      </aside>

      <A4StatementPrintSheet
        title="HMRC UK VAT STATEMENT"
        subtitle={`HMRC VAT Rate: ${rate}% (${mode.toUpperCase()})`}
        date={new Date().toISOString().slice(0, 10)}
        rows={[
          { label: 'Net Price', value: formatGBP(results.net) },
          { label: `VAT (${rate}%)`, value: formatGBP(results.vat), highlight: true },
        ]}
        totalLabel="Total Payable (£)"
        totalValue={formatGBP(results.gross)}
      />
    </div>
  );
}

/* =========================================================
   4. UAE VAT CALCULATOR
========================================================= */
export function UaeVatTool() {
  const [mode, setMode] = useState('exclusive');
  const [amount, setAmount] = useState('');
  const [copied, setCopied] = useState(false);

  const parsed = Math.max(0, parseFloat(amount) || 0);

  const results = useMemo(() => {
    if (mode === 'exclusive') {
      const net = parsed;
      const vat = net * 0.05;
      const gross = net + vat;
      return { net, vat, gross };
    } else {
      const gross = parsed;
      const net = gross / 1.05;
      const vat = gross - net;
      return { net, vat, gross };
    }
  }, [parsed, mode]);

  const copyBreakdown = async () => {
    const text = `UAE FTA 5% VAT Breakdown:\nNet Amount: ${formatAED(results.net)}\nVAT (5%): ${formatAED(results.vat)}\nTotal in AED: ${formatAED(results.gross)}`;
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        {/* Fixed End-to-End Tool Header (Column Layout) */}
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">UAE VAT Calculator</h1>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              UAE FTA 5%
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Calculate 5% UAE Federal Tax Authority VAT and net amounts.
          </p>
        </div>

        {/* Scrollable Center Form Section */}
        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* Step 1: VAT Rate Slab */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">1. UAE Federal Tax Authority Rate</label>
              <div className="p-2.5 rounded-lg bg-purple-50 text-[#7C3AED] font-bold text-xs border border-purple-200">
                Standard Rate: 5.0% VAT (Federal Decree-Law No. 8)
              </div>
            </div>

            {/* Step 2: Method */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">2. Calculation Method</label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('exclusive')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'exclusive' ? 'bg-white text-[#7C3AED] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  + Add 5% VAT
                </button>
                <button
                  type="button"
                  onClick={() => setMode('inclusive')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'inclusive' ? 'bg-white text-[#7C3AED] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  − Extract 5% VAT
                </button>
              </div>
            </div>

            {/* Step 3: Amount */}
            <div>
              <label htmlFor="uae-vat-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
                3. {mode === 'exclusive' ? 'Base Amount (AED)' : 'Gross Inclusive Amount (AED)'}
              </label>
              <input
                id="uae-vat-amount"
                type="number"
                min="0"
                placeholder="Enter amount (e.g. 5000)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Fixed Summary Sidebar */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">UAE FTA Summary</h3>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold">5% VAT</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Net Amount:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatAED(results.net)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">VAT (5%):</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatAED(results.vat)}</strong>
            </div>
          </div>
        </div>

        <ToolActionFooter
          totalLabel="Total in AED"
          totalValue={formatAED(results.gross)}
          shareTitle="UAE FTA 5% VAT Statement"
          shareText={`UAE FTA 5% VAT:\nNet: ${formatAED(results.net)}\nVAT (5%): ${formatAED(results.vat)}\nTotal: ${formatAED(results.gross)}`}
          filePrefix="invio-uae-vat"
          renderCanvas={() =>
            renderSimpleStatementCanvas({
              title: 'UAE FTA 5% VAT STATEMENT',
              subtitle: `UAE FTA Standard Rate: 5.0% (${mode.toUpperCase()})`,
              date: new Date().toISOString().slice(0, 10),
              rows: [
                { label: 'Net Amount', value: formatAED(results.net) },
                { label: 'VAT (5%)', value: formatAED(results.vat), highlight: true },
              ],
              totalLabel: 'Total in AED',
              totalValue: formatAED(results.gross),
            })
          }
        />
      </aside>

      <A4StatementPrintSheet
        title="UAE FTA 5% VAT STATEMENT"
        subtitle={`UAE FTA Standard Rate: 5.0% (${mode.toUpperCase()})`}
        date={new Date().toISOString().slice(0, 10)}
        rows={[
          { label: 'Net Amount', value: formatAED(results.net) },
          { label: 'VAT (5%)', value: formatAED(results.vat), highlight: true },
        ]}
        totalLabel="Total in AED"
        totalValue={formatAED(results.gross)}
      />
    </div>
  );
}

/* =========================================================
   5. FREE PAYSLIP GENERATOR
========================================================= */
export function PayslipGeneratorTool() {
  const [empName, setEmpName] = useState('');
  const [empId, setEmpId] = useState('');
  const [month, setMonth] = useState('');
  const [basic, setBasic] = useState('');
  const [hra, setHra] = useState('');
  const [allowance, setAllowance] = useState('');
  const [pf, setPf] = useState('');
  const [tds, setTds] = useState('');
  const [copied, setCopied] = useState(false);

  const b = Math.max(0, parseFloat(basic) || 0);
  const h = Math.max(0, parseFloat(hra) || 0);
  const a = Math.max(0, parseFloat(allowance) || 0);
  const totalEarnings = b + h + a;

  const p = Math.max(0, parseFloat(pf) || 0);
  const t = Math.max(0, parseFloat(tds) || 0);
  const totalDeductions = p + t;

  const netPay = Math.max(0, totalEarnings - totalDeductions);

  const copyBreakdown = async () => {
    const text = `Salary Slip Breakdown (${month || 'Monthly'}):\nEmployee: ${empName || 'N/A'} (${empId || 'ID: N/A'})\nGross Earnings: ${formatINR(totalEarnings)}\nTotal Deductions: ${formatINR(totalDeductions)}\nNet Take-Home: ${formatINR(netPay)}`;
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        {/* Fixed End-to-End Tool Header (Column Layout) */}
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">Free Payslip Generator</h1>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              Salary Slip
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Generate, customize, and print formal monthly employee salary pay slips.
          </p>
        </div>

        {/* Scrollable Center Form Section */}
        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* Employee Meta Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="ps-emp-name" className="block text-xs font-semibold text-slate-700 mb-1">Employee Name</label>
                <input
                  id="ps-emp-name"
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                />
              </div>
              <div>
                <label htmlFor="ps-emp-id" className="block text-xs font-semibold text-slate-700 mb-1">Employee ID</label>
                <input
                  id="ps-emp-id"
                  type="text"
                  placeholder="e.g. EMP-1042"
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                />
              </div>
              <div>
                <label htmlFor="ps-pay-month" className="block text-xs font-semibold text-slate-700 mb-1">Pay Period / Month</label>
                <input
                  id="ps-pay-month"
                  type="text"
                  placeholder="e.g. October 2026"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                />
              </div>
            </div>

            {/* Balanced Earnings & Deductions Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              {/* Earnings Card */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-2.5">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <strong className="text-xs font-bold text-slate-800 uppercase tracking-wider">Earnings (₹)</strong>
                  <span className="text-xs font-bold text-purple-700">{formatINR(totalEarnings)}</span>
                </div>
                <div>
                  <label htmlFor="ps-basic-salary" className="block text-[11px] font-semibold text-slate-600 mb-1">Basic Salary</label>
                  <input
                    id="ps-basic-salary"
                    type="number"
                    placeholder="0.00"
                    value={basic}
                    onChange={(e) => setBasic(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="ps-hra" className="block text-[11px] font-semibold text-slate-600 mb-1">House Rent Allowance (HRA)</label>
                  <input
                    id="ps-hra"
                    type="number"
                    placeholder="0.00"
                    value={hra}
                    onChange={(e) => setHra(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="ps-allowance" className="block text-[11px] font-semibold text-slate-600 mb-1">Special / Other Allowances</label>
                  <input
                    id="ps-allowance"
                    type="number"
                    placeholder="0.00"
                    value={allowance}
                    onChange={(e) => setAllowance(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold text-xs"
                  />
                </div>
              </div>

              {/* Deductions Card */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-2.5">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <strong className="text-xs font-bold text-slate-800 uppercase tracking-wider">Deductions (₹)</strong>
                  <span className="text-xs font-bold text-rose-600">−{formatINR(totalDeductions)}</span>
                </div>
                <div>
                  <label htmlFor="ps-pf" className="block text-[11px] font-semibold text-slate-600 mb-1">Provident Fund (PF)</label>
                  <input
                    id="ps-pf"
                    type="number"
                    placeholder="0.00"
                    value={pf}
                    onChange={(e) => setPf(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="ps-tds" className="block text-[11px] font-semibold text-slate-600 mb-1">Tax Withheld (TDS)</label>
                  <input
                    id="ps-tds"
                    type="number"
                    placeholder="0.00"
                    value={tds}
                    onChange={(e) => setTds(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Payslip Aside */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden text-xs no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <div>
            <h3 className="font-bold text-xs text-slate-900 tracking-tight">SALARY SLIP</h3>
            <span className="text-[10px] text-slate-500">{month || 'Monthly Statement'}</span>
          </div>
          <div className="text-right">
            <strong className="text-purple-700 block text-xs">{empName || 'Employee Name'}</strong>
            <span className="text-[10px] text-slate-400">{empId || 'ID: —'}</span>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <strong className="block text-slate-700 text-[10px] uppercase mb-1 font-mono">Earnings</strong>
              <div className="flex justify-between py-0.5 text-slate-600">
                <span>Basic Salary:</span>
                <strong className="text-slate-900 tabular-nums">{formatINR(b)}</strong>
              </div>
              <div className="flex justify-between py-0.5 text-slate-600">
                <span>HRA Allowance:</span>
                <strong className="text-slate-900 tabular-nums">{formatINR(h)}</strong>
              </div>
              <div className="flex justify-between py-0.5 text-slate-600">
                <span>Special Allowance:</span>
                <strong className="text-slate-900 tabular-nums">{formatINR(a)}</strong>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200 mt-1 font-bold text-slate-900 font-mono">
                <span>Gross Earnings:</span>
                <span>{formatINR(totalEarnings)}</span>
              </div>
            </div>

            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <strong className="block text-slate-700 text-[10px] uppercase mb-1 font-mono">Deductions</strong>
              <div className="flex justify-between py-0.5 text-slate-600">
                <span>Provident Fund (PF):</span>
                <strong className="text-slate-900 tabular-nums">{formatINR(p)}</strong>
              </div>
              <div className="flex justify-between py-0.5 text-slate-600">
                <span>Tax Withheld (TDS):</span>
                <strong className="text-slate-900 tabular-nums">{formatINR(t)}</strong>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200 mt-1 font-bold text-rose-600 font-mono">
                <span>Total Deductions:</span>
                <span>{formatINR(totalDeductions)}</span>
              </div>
            </div>
          </div>
        </div>

        <ToolActionFooter
          totalLabel="Net Take-Home"
          totalValue={formatINR(netPay)}
          shareTitle={`Salary Payslip - ${empName || 'Employee'} (${month || 'Monthly'})`}
          shareText={`Salary Payslip (${month || 'Monthly'}):\nEmployee: ${empName || 'Employee'} (${empId || '—'})\nGross Earnings: ${formatINR(totalEarnings)}\nTotal Deductions: ${formatINR(totalDeductions)}\nNet Pay: ${formatINR(netPay)}`}
          filePrefix="invio-payslip"
          renderCanvas={() =>
            renderSimpleStatementCanvas({
              title: 'EMPLOYEE SALARY SLIP',
              subtitle: empName ? `${empName} (${empId || 'ID: —'}) • ${month || 'Monthly'}` : (month || 'Monthly Statement'),
              date: new Date().toISOString().slice(0, 10),
              rows: [
                { label: 'Basic Salary', value: formatINR(b) },
                { label: 'HRA Allowance', value: formatINR(h) },
                { label: 'Special Allowance', value: formatINR(a) },
                { label: 'Gross Earnings', value: formatINR(totalEarnings), highlight: true },
                { label: 'Provident Fund (PF)', value: `-${formatINR(p)}` },
                { label: 'Tax Withheld (TDS)', value: `-${formatINR(t)}` },
                { label: 'Total Deductions', value: `-${formatINR(totalDeductions)}` },
              ],
              totalLabel: 'Net Take-Home',
              totalValue: formatINR(netPay),
            })
          }
        />
      </aside>

      <A4StatementPrintSheet
        title="EMPLOYEE SALARY SLIP"
        subtitle={empName ? `${empName} (${empId || 'ID: —'}) • ${month || 'Monthly'}` : (month || 'Monthly Statement')}
        date={new Date().toISOString().slice(0, 10)}
        rows={[
          { label: 'Basic Salary', value: formatINR(b) },
          { label: 'HRA Allowance', value: formatINR(h) },
          { label: 'Special Allowance', value: formatINR(a) },
          { label: 'Gross Earnings', value: formatINR(totalEarnings), highlight: true },
          { label: 'Provident Fund (PF)', value: `-${formatINR(p)}` },
          { label: 'Tax Withheld (TDS)', value: `-${formatINR(t)}` },
          { label: 'Total Deductions', value: `-${formatINR(totalDeductions)}` },
        ]}
        totalLabel="Net Take-Home"
        totalValue={formatINR(netPay)}
      />
    </div>
  );
}

/* =========================================================
   6. PAYCHECK CALCULATOR
========================================================= */
export function PaycheckTool() {
  const [taxRate, setTaxRate] = useState(20);
  const [grossSalary, setGrossSalary] = useState('');
  const [deductions, setDeductions] = useState('');
  const [copied, setCopied] = useState(false);

  const parsedGross = Math.max(0, parseFloat(grossSalary) || 0);
  const parsedTax = parsedGross * ((parseFloat(taxRate) || 0) / 100);
  const parsedDed = Math.max(0, parseFloat(deductions) || 0);
  const netTakeHome = Math.max(0, parsedGross - parsedTax - parsedDed);

  const copyBreakdown = async () => {
    const text = `Paycheck Breakdown:\nGross Salary: ${formatUSD(parsedGross)}\nTaxes (${taxRate}%): -${formatUSD(parsedTax)}\nDeductions: -${formatUSD(parsedDed)}\nNet Take-Home: ${formatUSD(netTakeHome)}`;
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        {/* Fixed End-to-End Tool Header (Column Layout) */}
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">Take-Home Paycheck Calculator</h1>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              Salary
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Calculate net take-home salary after taxes, social security, and deductions.
          </p>
        </div>

        {/* Scrollable Center Form Section */}
        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* Step 1: Tax Rate Slab */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">1. Estimated Tax Withholding Rate (%)</label>
              <div className="grid grid-cols-4 gap-1.5">
                {[10, 15, 20, 25].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTaxRate(t)}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      taxRate === t ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {t}%
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Gross Paycheck */}
            <div>
              <label htmlFor="pc-gross-salary" className="block text-xs font-semibold text-slate-700 mb-1.5">2. Gross Paycheck ($)</label>
              <input
                id="pc-gross-salary"
                type="number"
                min="0"
                placeholder="Enter gross paycheck (e.g. 5000)"
                value={grossSalary}
                onChange={(e) => setGrossSalary(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>

            {/* Step 3: Deductions */}
            <div>
              <label htmlFor="pc-deductions" className="block text-xs font-semibold text-slate-700 mb-1.5">3. Benefits &amp; Pre-Tax Deductions ($)</label>
              <input
                id="pc-deductions"
                type="number"
                min="0"
                placeholder="Enter benefits/deductions (e.g. 350)"
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Fixed Summary Sidebar */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Paycheck Breakdown</h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold">NET</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Gross Salary:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatUSD(parsedGross)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-rose-600 border-b border-slate-100">
              <span className="font-medium text-rose-600">Taxes Withheld ({taxRate}%):</span>
              <strong className="font-bold tabular-nums">−{formatUSD(parsedTax)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-rose-600 border-b border-slate-100">
              <span className="font-medium text-rose-600">Other Deductions:</span>
              <strong className="font-bold tabular-nums">−{formatUSD(parsedDed)}</strong>
            </div>
          </div>
        </div>

        <ToolActionFooter
          totalLabel="Net Take-Home Pay"
          totalValue={formatUSD(netTakeHome)}
          shareTitle="Take-Home Paycheck Breakdown"
          shareText={`Paycheck Breakdown:\nGross: ${formatUSD(parsedGross)}\nTaxes (${taxRate}%): -${formatUSD(parsedTax)}\nOther Deductions: -${formatUSD(parsedDed)}\nNet Take-Home: ${formatUSD(netTakeHome)}`}
          filePrefix="invio-paycheck"
          renderCanvas={() =>
            renderSimpleStatementCanvas({
              title: 'TAKE-HOME PAYCHECK BREAKDOWN',
              subtitle: `Tax Withholding: ${taxRate}%`,
              date: new Date().toISOString().slice(0, 10),
              rows: [
                { label: 'Gross Salary', value: formatUSD(parsedGross) },
                { label: `Taxes Withheld (${taxRate}%)`, value: `-${formatUSD(parsedTax)}` },
                { label: 'Other Deductions', value: `-${formatUSD(parsedDed)}` },
              ],
              totalLabel: 'Net Take-Home Pay',
              totalValue: formatUSD(netTakeHome),
            })
          }
        />
      </aside>

      <A4StatementPrintSheet
        title="TAKE-HOME PAYCHECK BREAKDOWN"
        subtitle={`Tax Withholding: ${taxRate}%`}
        date={new Date().toISOString().slice(0, 10)}
        rows={[
          { label: 'Gross Salary', value: formatUSD(parsedGross) },
          { label: `Taxes Withheld (${taxRate}%)`, value: `-${formatUSD(parsedTax)}` },
          { label: 'Other Deductions', value: `-${formatUSD(parsedDed)}` },
        ]}
        totalLabel="Net Take-Home Pay"
        totalValue={formatUSD(netTakeHome)}
      />
    </div>
  );
}

/* =========================================================
   7. HRA EXEMPTION CALCULATOR
========================================================= */
export function HraExemptionTool() {
  const [isMetro, setIsMetro] = useState(true);
  const [basicSalary, setBasicSalary] = useState('');
  const [hraReceived, setHraReceived] = useState('');
  const [rentPaid, setRentPaid] = useState('');
  const [copied, setCopied] = useState(false);

  const basic = Math.max(0, parseFloat(basicSalary) || 0);
  const hra = Math.max(0, parseFloat(hraReceived) || 0);
  const rent = Math.max(0, parseFloat(rentPaid) || 0);

  const limit1 = hra;
  const limit2 = Math.max(0, rent - 0.1 * basic);
  const limit3 = isMetro ? 0.5 * basic : 0.4 * basic;

  const exemptedHra = basic === 0 && rent === 0 && hra === 0 ? 0 : Math.min(limit1, limit2, limit3);
  const taxableHra = Math.max(0, hra - exemptedHra);

  const copyBreakdown = async () => {
    const text = `HRA Exemption Breakdown (Sec 10(13A)):\nBasic Salary: ${formatINR(basic)}\nHRA Received: ${formatINR(hra)}\nRent Paid: ${formatINR(rent)}\nTax-Exempt HRA: ${formatINR(exemptedHra)}\nTaxable HRA: ${formatINR(taxableHra)}`;
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        {/* Fixed End-to-End Tool Header (Column Layout) */}
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">HRA Exemption Calculator</h1>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              Sec 10(13A)
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Calculate tax-exempt House Rent Allowance under the Income Tax Act.
          </p>
        </div>

        {/* Scrollable Center Form Section */}
        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* Step 1: City Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">1. City Category (Exemption Slab)</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsMetro(true)}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    isMetro ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Metro City (50% Basic)
                </button>
                <button
                  type="button"
                  onClick={() => setIsMetro(false)}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    !isMetro ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Non-Metro City (40% Basic)
                </button>
              </div>
            </div>

            {/* Step 2: Basic Salary */}
            <div>
              <label htmlFor="hra-basic-salary" className="block text-xs font-semibold text-slate-700 mb-1.5">2. Annual Basic Salary + DA (₹)</label>
              <input
                id="hra-basic-salary"
                type="number"
                min="0"
                placeholder="Enter annual basic (e.g. 500000)"
                value={basicSalary}
                onChange={(e) => setBasicSalary(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>

            {/* Step 3: HRA Received */}
            <div>
              <label htmlFor="hra-received" className="block text-xs font-semibold text-slate-700 mb-1.5">3. Total Annual HRA Received from Employer (₹)</label>
              <input
                id="hra-received"
                type="number"
                min="0"
                placeholder="Enter HRA received (e.g. 200000)"
                value={hraReceived}
                onChange={(e) => setHraReceived(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>

            {/* Step 4: Rent Paid */}
            <div>
              <label htmlFor="hra-rent-paid" className="block text-xs font-semibold text-slate-700 mb-1.5">4. Total Annual Rent Paid (₹)</label>
              <input
                id="hra-rent-paid"
                type="number"
                min="0"
                placeholder="Enter annual rent paid (e.g. 240000)"
                value={rentPaid}
                onChange={(e) => setRentPaid(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Fixed Summary Sidebar */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Exemption 3-Rules</h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold">SEC 10(13A)</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">1. HRA Received:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatINR(hra)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">2. Rent − 10% Basic:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatINR(limit2)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">3. {isMetro ? '50%' : '40%'} of Basic:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatINR(limit3)}</strong>
            </div>
            <div className="flex justify-between text-emerald-600 font-bold pt-1.5">
              <span>Tax-Exempt HRA (Lowest):</span>
              <span className="tabular-nums">{formatINR(exemptedHra)}</span>
            </div>
          </div>
        </div>

        <ToolActionFooter
          totalLabel="Taxable HRA Amount"
          totalValue={formatINR(taxableHra)}
          shareTitle="HRA Exemption Statement (Sec 10(13A))"
          shareText={`HRA Exemption (${isMetro ? 'Metro 50%' : 'Non-Metro 40%'}):\nHRA Received: ${formatINR(hra)}\nExempt HRA: ${formatINR(exemptedHra)}\nTaxable HRA: ${formatINR(taxableHra)}`}
          filePrefix="invio-hra"
          renderCanvas={() =>
            renderSimpleStatementCanvas({
              title: 'HRA EXEMPTION STATEMENT (SEC 10(13A))',
              subtitle: isMetro ? 'Metro City (50% Basic)' : 'Non-Metro City (40% Basic)',
              date: new Date().toISOString().slice(0, 10),
              rows: [
                { label: '1. HRA Received', value: formatINR(hra) },
                { label: '2. Rent - 10% Basic', value: formatINR(limit2) },
                { label: `3. ${isMetro ? '50%' : '40%'} of Basic`, value: formatINR(limit3) },
                { label: 'Tax-Exempt HRA (Lowest)', value: formatINR(exemptedHra), highlight: true },
              ],
              totalLabel: 'Taxable HRA Amount',
              totalValue: formatINR(taxableHra),
            })
          }
        />
      </aside>

      <A4StatementPrintSheet
        title="HRA EXEMPTION STATEMENT (SEC 10(13A))"
        subtitle={isMetro ? 'Metro City (50% Basic)' : 'Non-Metro City (40% Basic)'}
        date={new Date().toISOString().slice(0, 10)}
        rows={[
          { label: '1. HRA Received', value: formatINR(hra) },
          { label: '2. Rent − 10% Basic', value: formatINR(limit2) },
          { label: `3. ${isMetro ? '50%' : '40%'} of Basic`, value: formatINR(limit3) },
          { label: 'Tax-Exempt HRA (Lowest)', value: formatINR(exemptedHra), highlight: true },
        ]}
        totalLabel="Taxable HRA Amount"
        totalValue={formatINR(taxableHra)}
      />
    </div>
  );
}

/* =========================================================
   8. GRATUITY CALCULATOR
========================================================= */
export function GratuityTool() {
  const [lastSalary, setLastSalary] = useState('');
  const [tenure, setTenure] = useState('');
  const [copied, setCopied] = useState(false);

  const salary = Math.max(0, parseFloat(lastSalary) || 0);
  const years = Math.max(0, parseFloat(tenure) || 0);

  const rawGratuity = (15 * salary * years) / 26;
  const gratuityPayout = Math.min(2000000, rawGratuity);

  const copyBreakdown = async () => {
    const text = `Gratuity Payout Summary:\nLast Salary (Basic+DA): ${formatINR(salary)}\nYears of Service: ${years} Years\nGratuity Benefit: ${formatINR(gratuityPayout)}`;
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        {/* Fixed End-to-End Tool Header (Column Layout) */}
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">Gratuity Calculator</h1>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              Gratuity Act
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Calculate employee gratuity payout under Payment of Gratuity Act.
          </p>
        </div>

        {/* Scrollable Center Form Section */}
        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* Step 1: Formula Standard */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">1. Statutory Gratuity Formula</label>
              <div className="p-2.5 rounded-lg bg-purple-50 text-[#7C3AED] font-bold text-xs border border-purple-200">
                15 × (Monthly Basic + DA) × Completed Years / 26 Working Days
              </div>
            </div>

            {/* Step 2: Last Salary */}
            <div>
              <label htmlFor="grat-last-salary" className="block text-xs font-semibold text-slate-700 mb-1.5">2. Last Drawn Monthly Basic + DA (₹)</label>
              <input
                id="grat-last-salary"
                type="number"
                min="0"
                placeholder="Enter monthly basic + DA (e.g. 50000)"
                value={lastSalary}
                onChange={(e) => setLastSalary(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>

            {/* Step 3: Tenure */}
            <div>
              <label htmlFor="grat-tenure" className="block text-xs font-semibold text-slate-700 mb-1.5">3. Completed Years of Service</label>
              <input
                id="grat-tenure"
                type="number"
                min="1"
                max="50"
                placeholder="Enter years of service (e.g. 5)"
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
              <span className="text-[11px] text-slate-400 block mt-1">Requires minimum 5 continuous years of employment for statutory claim.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Fixed Summary Sidebar */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Payout Summary</h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold">15/26</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Last Salary:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatINR(salary)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Tenure:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{years} Years</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Statutory Cap:</span>
              <strong className="text-slate-900 font-bold tabular-nums">₹20,00,000</strong>
            </div>
          </div>
        </div>

        <ToolActionFooter
          totalLabel="Total Gratuity Payout"
          totalValue={formatINR(gratuityPayout)}
          shareTitle="Gratuity Benefit Statement"
          shareText={`Gratuity Payout:\nLast Salary: ${formatINR(salary)}\nTenure: ${years} Years\nTotal Gratuity: ${formatINR(gratuityPayout)}`}
          filePrefix="invio-gratuity"
          renderCanvas={() =>
            renderSimpleStatementCanvas({
              title: 'GRATUITY BENEFIT STATEMENT',
              subtitle: `Service Tenure: ${years} Years`,
              date: new Date().toISOString().slice(0, 10),
              rows: [
                { label: 'Last Salary', value: formatINR(salary) },
                { label: 'Tenure', value: `${years} Years` },
                { label: 'Statutory Cap', value: '₹20,00,000' },
              ],
              totalLabel: 'Total Gratuity Payout',
              totalValue: formatINR(gratuityPayout),
            })
          }
        />
      </aside>

      <A4StatementPrintSheet
        title="GRATUITY BENEFIT STATEMENT"
        subtitle={`Service Tenure: ${years} Years`}
        date={new Date().toISOString().slice(0, 10)}
        rows={[
          { label: 'Last Salary', value: formatINR(salary) },
          { label: 'Tenure', value: `${years} Years` },
          { label: 'Statutory Cap', value: '₹20,00,000' },
        ]}
        totalLabel="Total Gratuity Payout"
        totalValue={formatINR(gratuityPayout)}
      />
    </div>
  );
}

/* =========================================================
   9. PROJECT COST ESTIMATE CALCULATOR
========================================================= */
export function ProjectEstimateTool() {
  const [contingency, setContingency] = useState(15);
  const [hours, setHours] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [fixedExpenses, setFixedExpenses] = useState('');
  const [copied, setCopied] = useState(false);

  const h = Math.max(0, parseFloat(hours) || 0);
  const r = Math.max(0, parseFloat(hourlyRate) || 0);
  const totalLabor = h * r;
  const expenses = Math.max(0, parseFloat(fixedExpenses) || 0);
  const subtotal = totalLabor + expenses;
  const contingencyBuffer = subtotal * ((parseFloat(contingency) || 0) / 100);
  const totalEstimate = subtotal + contingencyBuffer;

  const copyBreakdown = async () => {
    const text = `Project Estimate Breakdown:\nLabor (${h}h @ $${r}/h): ${formatUSD(totalLabor)}\nDirect Costs: ${formatUSD(expenses)}\nContingency (${contingency}%): ${formatUSD(contingencyBuffer)}\nTotal Quote: ${formatUSD(totalEstimate)}`;
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        {/* Fixed End-to-End Tool Header (Column Layout) */}
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">Project Cost Estimator</h1>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              Agency &amp; Freelance
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Estimate client quotes, labor hours, direct costs, and contingency risk buffer.
          </p>
        </div>

        {/* Scrollable Center Form Section */}
        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* Step 1: Contingency Buffer */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">1. Risk Contingency Buffer Slab (%)</label>
              <div className="grid grid-cols-5 gap-1.5">
                {[0, 10, 15, 20, 25].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setContingency(c)}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      contingency === c ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {c}%
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Hours & Rate */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pe-labor-hours" className="block text-xs font-semibold text-slate-700 mb-1.5">2. Estimated Labor Hours</label>
                <input
                  id="pe-labor-hours"
                  type="number"
                  min="1"
                  placeholder="e.g. 100"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
                />
              </div>
              <div>
                <label htmlFor="pe-hourly-rate" className="block text-xs font-semibold text-slate-700 mb-1.5">3. Hourly Rate ($)</label>
                <input
                  id="pe-hourly-rate"
                  type="number"
                  min="0"
                  placeholder="e.g. 50"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
                />
              </div>
            </div>

            {/* Step 3: Fixed Expenses */}
            <div>
              <label htmlFor="pe-fixed-costs" className="block text-xs font-semibold text-slate-700 mb-1.5">4. Fixed Materials &amp; Third-Party Costs ($)</label>
              <input
                id="pe-fixed-costs"
                type="number"
                min="0"
                placeholder="e.g. 500"
                value={fixedExpenses}
                onChange={(e) => setFixedExpenses(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Fixed Summary Sidebar */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Quote Breakdown</h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold">{contingency}% BUFFER</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Labor ({h}h @ ${r}/h):</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatUSD(totalLabor)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Fixed Expenses:</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatUSD(expenses)}</strong>
            </div>
            <div className="flex justify-between py-1.5 text-slate-600 border-b border-slate-100">
              <span className="font-medium text-slate-500">Contingency ({contingency}%):</span>
              <strong className="text-slate-900 font-bold tabular-nums">{formatUSD(contingencyBuffer)}</strong>
            </div>
          </div>
        </div>

        <ToolActionFooter
          totalLabel="Recommended Quote"
          totalValue={formatUSD(totalEstimate)}
          shareTitle="Project Cost Estimate Quote"
          shareText={`Project Cost Estimate:\nLabor (${h}h @ $${r}/h): ${formatUSD(totalLabor)}\nFixed Expenses: ${formatUSD(expenses)}\nContingency (${contingency}%): ${formatUSD(contingencyBuffer)}\nRecommended Quote: ${formatUSD(totalEstimate)}`}
          filePrefix="invio-estimate"
          renderCanvas={() =>
            renderSimpleStatementCanvas({
              title: 'PROJECT COST ESTIMATE QUOTE',
              subtitle: `Contingency Buffer: ${contingency}%`,
              date: new Date().toISOString().slice(0, 10),
              rows: [
                { label: `Labor (${h}h @ $${r}/h)`, value: formatUSD(totalLabor) },
                { label: 'Fixed Expenses', value: formatUSD(expenses) },
                { label: `Contingency (${contingency}%)`, value: formatUSD(contingencyBuffer) },
              ],
              totalLabel: 'Recommended Quote',
              totalValue: formatUSD(totalEstimate),
            })
          }
        />
      </aside>

      <A4StatementPrintSheet
        title="PROJECT COST ESTIMATE QUOTE"
        subtitle={`Contingency Buffer: ${contingency}%`}
        date={new Date().toISOString().slice(0, 10)}
        rows={[
          { label: `Labor (${h}h @ $${r}/h)`, value: formatUSD(totalLabor) },
          { label: 'Fixed Expenses', value: formatUSD(expenses) },
          { label: `Contingency (${contingency}%)`, value: formatUSD(contingencyBuffer) },
        ]}
        totalLabel="Recommended Quote"
        totalValue={formatUSD(totalEstimate)}
      />
    </div>
  );
}

/* =========================================================
   10. FREE ONLINE INVOICE GENERATOR
========================================================= */
const CURRENCY_FORMATTERS = {
  INR: formatINR,
  USD: formatUSD,
  GBP: formatGBP,
  AED: formatAED,
};

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function intToWords(n) {
  if (n === 0) return 'Zero';
  if (n < 20) return ONES[n];
  if (n < 100) return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${intToWords(n % 100)}` : ''}`;
  if (n < 100000) return `${intToWords(Math.floor(n / 1000))} Thousand${n % 1000 ? ` ${intToWords(n % 1000)}` : ''}`;
  if (n < 10000000) return `${intToWords(Math.floor(n / 100000))} Lakh${n % 100000 ? ` ${intToWords(n % 100000)}` : ''}`;
  return `${intToWords(Math.floor(n / 10000000))} Crore${n % 10000000 ? ` ${intToWords(n % 10000000)}` : ''}`;
}

const CURRENCY_WORD_NAMES = {
  INR: ['Rupees', 'Paise'],
  USD: ['Dollars', 'Cents'],
  GBP: ['Pounds', 'Pence'],
  AED: ['Dirhams', 'Fils'],
};

function amountInWords(amount, currency) {
  const [majorName, minorName] = CURRENCY_WORD_NAMES[currency] || ['Units', 'Subunits'];
  const whole = Math.floor(Math.max(0, amount));
  const frac = Math.round((Math.max(0, amount) - whole) * 100);
  const wholePart = `${intToWords(whole)} ${majorName}`;
  return frac > 0 ? `${wholePart} and ${intToWords(frac)} ${minorName} Only` : `${wholePart} Only`;
}

const TAX_PRESETS_BY_CURRENCY = {
  INR: { label: 'GST Rate (%)', taxName: 'GST', rates: [0, 5, 12, 18, 28], defaultRate: 18 },
  GBP: { label: 'VAT Rate (%)', taxName: 'VAT', rates: [0, 5, 20], defaultRate: 20 },
  AED: { label: 'VAT Rate (%)', taxName: 'VAT', rates: [0, 5], defaultRate: 5 },
  USD: { label: 'Tax Rate (%)', taxName: 'Tax', rates: [0, 5, 8, 10], defaultRate: 0 },
};

const SHOP_STORAGE_KEY = 'invio_tool_shop_details';

function readStoredShopDetails() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(SHOP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    }
  } catch {
    // Ignore storage access or parse errors in restricted contexts
  }
  return {};
}

function writeStoredShopDetails(details) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify(details));
    }
  } catch {
    // Ignore storage quota / access errors
  }
}

function optimizeLogoToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('Please select a PNG, JPG, or WebP image.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const max = 240;
        let { width, height } = img;
        if (width > height && width > max) {
          height = Math.round((height * max) / width);
          width = max;
        } else if (height > max) {
          width = Math.round((width * max) / height);
          height = max;
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(ev.target?.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('Could not read image.'));
      img.src = String(ev.target?.result || '');
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export function InvoiceGeneratorTool({ isOverview = false }) {
  const invoiceDate = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const invoiceNumber = 'INV-1001';
  const [logoUrl, setLogoUrl] = useState('');
  const [sellerName, setSellerName] = useState('Sharma Enterprises');
  const [sellerGstin, setSellerGstin] = useState('');
  const [sellerAddress, setSellerAddress] = useState('');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [currency, setCurrency] = useState('INR');
  const [taxRate, setTaxRate] = useState(18);
  const [taxMode, setTaxMode] = useState('intra'); // 'intra' (CGST+SGST) | 'inter' (IGST)
  const [discount, setDiscount] = useState('');
  const [discountType, setDiscountType] = useState('amount'); // 'amount' | 'percent'
  const [notes, setNotes] = useState('Thank you for your business!');
  const [items, setItems] = useState([
    { id: 1, name: 'Product or Service Item', qty: 1, price: 1000 },
  ]);
  const [copied, setCopied] = useState('');
  const [sendMenuOpen, setSendMenuOpen] = useState(false);
  const logoImgRef = useRef(null);
  const hasHydratedShopRef = useRef(false);

  // Hydrate saved shop details after mount so SSR HTML matches initial client render (prevents React #418)
  useEffect(() => {
    const saved = readStoredShopDetails();
    if (saved.logoUrl) setLogoUrl(saved.logoUrl);
    if (typeof saved.sellerName === 'string') setSellerName(saved.sellerName);
    if (typeof saved.sellerGstin === 'string') setSellerGstin(saved.sellerGstin);
    if (typeof saved.sellerAddress === 'string') setSellerAddress(saved.sellerAddress);
    if (typeof saved.currency === 'string') setCurrency(saved.currency);
    if (typeof saved.taxRate === 'number') setTaxRate(saved.taxRate);
    if (typeof saved.taxMode === 'string') setTaxMode(saved.taxMode);
    if (typeof saved.notes === 'string') setNotes(saved.notes);
    hasHydratedShopRef.current = true;
  }, []);

  useEffect(() => {
    if (!hasHydratedShopRef.current) return;
    writeStoredShopDetails({
      logoUrl,
      sellerName,
      sellerGstin,
      sellerAddress,
      currency,
      taxRate,
      taxMode,
      notes,
    });
  }, [logoUrl, sellerName, sellerGstin, sellerAddress, currency, taxRate, taxMode, notes]);

  useEffect(() => {
    if (!logoUrl) {
      logoImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      logoImgRef.current = img;
    };
    img.onerror = () => {
      logoImgRef.current = null;
    };
    img.src = logoUrl;
  }, [logoUrl]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await optimizeLogoToDataUrl(file);
      setLogoUrl(dataUrl);
    } catch {
      // Ignore invalid image files
    }
  };

  const clearLogo = () => {
    setLogoUrl('');
  };

  const fmt = CURRENCY_FORMATTERS[currency] || formatINR;
  const taxMeta = TAX_PRESETS_BY_CURRENCY[currency] || TAX_PRESETS_BY_CURRENCY.USD;
  const HeadingTag = isOverview ? 'h2' : 'h1';

  const handleCurrencyChange = (nextCurrency) => {
    setCurrency(nextCurrency);
    const meta = TAX_PRESETS_BY_CURRENCY[nextCurrency] || TAX_PRESETS_BY_CURRENCY.USD;
    setTaxRate(meta.defaultRate);
  };

  const summary = useMemo(() => {
    const subtotal = round2(
      items.reduce(
        (sum, item) => sum + Math.max(0, Number(item.qty) || 0) * Math.max(0, Number(item.price) || 0),
        0
      )
    );
    const rawDisc = Math.max(0, parseFloat(discount) || 0);
    const disc = round2(
      discountType === 'percent'
        ? Math.min(subtotal, subtotal * (Math.min(100, rawDisc) / 100))
        : Math.min(subtotal, rawDisc)
    );
    const taxable = round2(Math.max(0, subtotal - disc));
    const rate = Math.max(0, parseFloat(taxRate) || 0);
    const tax = round2(taxable * (rate / 100));
    const cgst = currency === 'INR' && taxMode === 'intra' ? round2(tax / 2) : 0;
    const sgst = currency === 'INR' && taxMode === 'intra' ? round2(tax - cgst) : 0;
    const igst = currency === 'INR' && taxMode === 'inter' ? tax : 0;
    const total = round2(taxable + tax);
    return { subtotal, disc, taxable, tax, cgst, sgst, igst, total };
  }, [items, discount, discountType, taxRate, taxMode, currency]);

  const updateItem = (id, field, value) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now() + prev.length, name: `Item ${prev.length + 1}`, qty: 1, price: 0 },
    ]);
  };

  const removeItem = (id) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const buildInvoiceShareText = () => {
    const lines = items.map(
      (it) => `- ${it.name || 'Item'} x${it.qty || 0} @ ${fmt(Number(it.price) || 0)}: ${fmt((Number(it.qty) || 0) * (Number(it.price) || 0))}`
    );
    const taxLines = currency === 'INR' && taxRate > 0
      ? (taxMode === 'intra'
          ? `CGST (${taxRate / 2}%): ${fmt(summary.cgst)}\nSGST (${taxRate / 2}%): ${fmt(summary.sgst)}`
          : `IGST (${taxRate}%): ${fmt(summary.igst)}`)
      : `${taxMeta.taxName} (${taxRate}%): ${fmt(summary.tax)}`;
    return `TAX INVOICE (${invoiceDate})\nFrom: ${sellerName}${sellerGstin ? ` (GSTIN: ${sellerGstin})` : ''}\nTo: ${customerName}\n\n${lines.join('\n')}\n\nSubtotal: ${fmt(summary.subtotal)}${summary.disc > 0 ? `\nDiscount: -${fmt(summary.disc)}` : ''}\n${taxLines}\nTotal: ${fmt(summary.total)}${notes ? `\n\nNote: ${notes}` : ''}`;
  };

  const renderInvoiceCanvas = () => {
    const w = 1000;
    const rowH = 38;
    const h = Math.max(1220, 720 + items.length * rowH);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Optional preloaded session logo (synchronous draw for Safari clipboard gesture)
    let textX = 60;
    if (logoImgRef.current) {
      try {
        ctx.drawImage(logoImgRef.current, 60, 46, 56, 56);
        textX = 132;
      } catch {
        // Ignore logo draw failure
      }
    }

    // Header (matches desktop PrintableInvoice A4)
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(sellerName || 'Your Business', textX, 74);

    ctx.fillStyle = '#475569';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    let leftY = 100;
    if (sellerAddress) {
      ctx.fillText(sellerAddress, textX, leftY);
      leftY += 20;
    }
    if (sellerGstin) {
      ctx.fillText(`${taxMeta.taxName === 'GST' ? 'GSTIN' : `${taxMeta.taxName} ID`}: ${sellerGstin}`, textX, leftY);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 26px system-ui, -apple-system, sans-serif';
    ctx.fillText('TAX INVOICE', w - 60, 74);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`Invoice No: ${invoiceNumber}`, w - 60, 100);
    ctx.textAlign = 'left';

    const drawDashedLine = (yPos) => {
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

    drawDashedLine(138);

    // Meta Grid: BILL TO (left) & INVOICE DETAILS (right)
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.fillText('BILL TO', 60, 172);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(customerName || 'Walk-in Customer', 60, 198);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.fillText('INVOICE DETAILS', w - 60, 172);
    ctx.fillStyle = '#475569';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Date: ${invoiceDate}   •   Currency: ${currency}`, w - 60, 198);
    ctx.textAlign = 'left';

    // Table Header
    const tableTop = 240;
    drawDashedLine(tableTop);
    drawDashedLine(tableTop + 38);

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.fillText('#', 70, tableTop + 24);
    ctx.fillText('ITEM & DESCRIPTION', 110, tableTop + 24);
    ctx.textAlign = 'right';
    ctx.fillText('QTY', 580, tableTop + 24);
    ctx.fillText('RATE', 710, tableTop + 24);
    ctx.fillText(taxMeta.taxName.toUpperCase(), 805, tableTop + 24);
    ctx.fillText('AMOUNT', w - 68, tableTop + 24);
    ctx.textAlign = 'left';

    let y = tableTop + 38;
    items.forEach((item, idx) => {
      const qty = Math.max(0, Number(item.qty) || 0);
      const price = Math.max(0, Number(item.price) || 0);
      const lineTotal = qty * price;
      drawDashedLine(y + rowH);

      ctx.fillStyle = '#0f172a';
      ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(String(idx + 1), 70, y + 24);
      ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(String(item.name || 'Item').slice(0, 44), 110, y + 24);

      ctx.textAlign = 'right';
      ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(String(qty), 580, y + 24);
      ctx.fillText(fmt(price), 710, y + 24);
      ctx.fillText(taxRate ? `${taxRate}%` : '-', 805, y + 24);
      ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(fmt(lineTotal), w - 68, y + 24);
      ctx.textAlign = 'left';
      y += rowH;
    });

    // Summary Block
    let sy = y + 36;
    const boxX = w - 420;
    const drawSummaryRow = (label, val, color = '#475569') => {
      ctx.fillStyle = color;
      ctx.font = '14px system-ui, -apple-system, sans-serif';
      ctx.fillText(label, boxX, sy);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(val, w - 60, sy);
      ctx.textAlign = 'left';
      sy += 26;
    };

    drawSummaryRow('Subtotal', fmt(summary.subtotal));
    if (summary.disc > 0) {
      drawSummaryRow(`Discount${discountType === 'percent' ? ` (${discount || 0}%)` : ''}`, `-${fmt(summary.disc)}`, '#047857');
    }
    if (currency === 'INR' && taxRate > 0) {
      if (taxMode === 'intra') {
        drawSummaryRow(`CGST (${taxRate / 2}%):`, fmt(summary.cgst));
        drawSummaryRow(`SGST (${taxRate / 2}%):`, fmt(summary.sgst));
      } else {
        drawSummaryRow(`IGST (${taxRate}%):`, fmt(summary.igst));
      }
    } else if (taxRate > 0) {
      drawSummaryRow(`${taxMeta.taxName} (${taxRate}%):`, fmt(summary.tax));
    }

    drawDashedLine(sy - 10);
    sy += 16;
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('GRAND TOTAL', boxX, sy);
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(fmt(summary.total), w - 60, sy);
    ctx.textAlign = 'left';

    sy += 20;
    drawDashedLine(sy);
    sy += 22;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillText('AMOUNT IN WORDS', w - 60, sy);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(amountInWords(summary.total, currency), w - 60, sy + 20);
    ctx.textAlign = 'left';

    const bottomY = sy + 56;
    if (notes) {
      drawDashedLine(bottomY - 20);
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 13px system-ui, -apple-system, sans-serif';
      ctx.fillText(notes, 60, bottomY + 4);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px system-ui, -apple-system, sans-serif';
    ctx.fillText('Generated with Invio • https://invio.timrio.com', w - 60, h - 32);
    ctx.textAlign = 'left';

    return canvas;
  };

  const copyInvoiceJpeg = () => {
    void copyCanvasImage(renderInvoiceCanvas, `invoice-${invoiceDate}.jpg`).then((res) => {
      if (res) {
        setCopied(res === 'downloaded' ? 'Saved' : 'Copied');
        setTimeout(() => setCopied(''), 2000);
      }
    });
  };

  const handleShareInvoiceImage = async () => {
    const shared = await shareCanvasJpeg({
      getCanvas: renderInvoiceCanvas,
      filename: `invoice-${invoiceDate}.jpg`,
      title: `Invoice from ${sellerName || 'Business'} (${invoiceDate})`,
      text: buildInvoiceShareText(),
    });
    if (!shared) {
      await downloadCanvasJpeg(renderInvoiceCanvas, `invoice-${invoiceDate}.jpg`);
    }
    setSendMenuOpen(false);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden print:block print:h-auto print:overflow-visible print:w-full">
      {/* Center Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#f8fafc] no-print print:hidden">
        <div className="w-full h-14 bg-white border-b border-slate-200 px-5 sm:px-6 shrink-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <HeadingTag className="text-sm font-bold text-slate-900 tracking-tight leading-tight">
              Free Online Invoice Generator
            </HeadingTag>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
              No Sign-Up
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
            Create, customize, and print or save a clean GST/tax PDF invoice free in seconds.
          </p>
        </div>

        <div className="flex-1 h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 form-section-input">
            {/* 1. Shop / Business Details + Session Logo */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  1. Shop Details
                </span>
                <div className="flex items-center gap-2">
                  {logoUrl ? (
                    <div className="flex items-center gap-2">
                      <img
                        src={logoUrl}
                        alt="Shop logo"
                        className="size-8 rounded-lg object-contain border border-slate-200 bg-white p-0.5"
                      />
                      <button
                        type="button"
                        onClick={clearLogo}
                        className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove logo
                      </button>
                    </div>
                  ) : (
                    <label className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 text-[11px] font-semibold text-slate-700 hover:text-[#7C3AED] transition-colors cursor-pointer">
                      + Upload Logo
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleLogoUpload}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ig-seller-name" className="block text-xs font-semibold text-slate-700 mb-1">Your Shop / Business Name</label>
                  <input
                    id="ig-seller-name"
                    type="text"
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                  />
                </div>
                <div>
                  <label htmlFor="ig-seller-gstin" className="block text-xs font-semibold text-slate-700 mb-1">GSTIN / Tax ID (Optional)</label>
                  <input
                    id="ig-seller-gstin"
                    type="text"
                    placeholder="e.g. 29ABCDE1234F1Z5"
                    value={sellerGstin}
                    onChange={(e) => setSellerGstin(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                  />
                </div>
                <div>
                  <label htmlFor="ig-seller-addr" className="block text-xs font-semibold text-slate-700 mb-1">City / Address / Phone (Optional)</label>
                  <input
                    id="ig-seller-addr"
                    type="text"
                    placeholder="City, State • Phone"
                    value={sellerAddress}
                    onChange={(e) => setSellerAddress(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                  />
                </div>
                <div>
                  <label htmlFor="ig-currency" className="block text-xs font-semibold text-slate-700 mb-1">Currency</label>
                  <select
                    id="ig-currency"
                    value={currency}
                    onChange={(e) => handleCurrencyChange(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-slate-200 bg-slate-50/50 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="AED">AED</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 2. Customer Details */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                2. Customer Details
              </span>
              <div>
                <label htmlFor="ig-customer-name" className="block text-xs font-semibold text-slate-700 mb-1">Bill To (Customer Name)</label>
                <input
                  id="ig-customer-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                />
              </div>
            </div>

            {/* 3. Line Items */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">3. Invoice Line Items</span>
                <span className="text-[10px] font-semibold text-slate-400">
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="hidden sm:grid grid-cols-12 gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 px-0.5 mb-1">
                <span className="col-span-5">Item / Description</span>
                <span className="col-span-2">Qty</span>
                <span className="col-span-2">Rate</span>
                <span className="col-span-2 text-right">Amount</span>
                <span className="col-span-1" />
              </div>
              <div className="space-y-2">
                {items.map((item, idx) => {
                  const lineTotal = Math.max(0, Number(item.qty) || 0) * Math.max(0, Number(item.price) || 0);
                  return (
                    <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        aria-label={`Item ${idx + 1} description`}
                        placeholder="Item name"
                        value={item.name}
                        onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                        className="col-span-12 sm:col-span-5 h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                      />
                      <input
                        type="number"
                        min="1"
                        aria-label={`Item ${idx + 1} quantity`}
                        placeholder="Qty"
                        value={item.qty}
                        onChange={(e) => updateItem(item.id, 'qty', e.target.value)}
                        className="col-span-4 sm:col-span-2 h-8 px-2 rounded-lg border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                      />
                      <input
                        type="number"
                        min="0"
                        aria-label={`Item ${idx + 1} unit price`}
                        placeholder="Rate"
                        value={item.price}
                        onChange={(e) => updateItem(item.id, 'price', e.target.value)}
                        className="col-span-4 sm:col-span-2 h-8 px-2 rounded-lg border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                      />
                      <span className="col-span-3 sm:col-span-2 text-right text-xs font-bold text-slate-700 truncate">
                        {fmt(lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        disabled={items.length <= 1}
                        aria-label={`Remove item ${idx + 1}`}
                        className="col-span-1 h-8 text-xs font-bold text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={addItem}
                  className="px-4 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-xs font-semibold text-[#7C3AED] transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  + Add Line Item
                </button>
              </div>
            </div>

            {/* Tax, GST Split & Discount */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-700">{taxMeta.label}</span>
                  {currency === 'INR' && taxRate > 0 && (
                    <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setTaxMode('intra')}
                        className={`px-1.5 py-0.5 rounded cursor-pointer ${taxMode === 'intra' ? 'bg-white text-[#7C3AED] shadow-xs' : 'text-slate-500'}`}
                      >
                        CGST+SGST
                      </button>
                      <button
                        type="button"
                        onClick={() => setTaxMode('inter')}
                        className={`px-1.5 py-0.5 rounded cursor-pointer ${taxMode === 'inter' ? 'bg-white text-[#7C3AED] shadow-xs' : 'text-slate-500'}`}
                      >
                        IGST
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {taxMeta.rates.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTaxRate(r)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        Number(taxRate) === r ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {r}%
                    </button>
                  ))}
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    aria-label="Custom tax rate percentage"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                    className="w-14 h-8 px-1.5 text-center rounded-lg border border-slate-200 bg-slate-50/50 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="ig-discount" className="text-xs font-semibold text-slate-700">Discount</label>
                  <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setDiscountType('amount')}
                      className={`px-1.5 py-0.5 rounded cursor-pointer ${discountType === 'amount' ? 'bg-white text-[#7C3AED] shadow-xs' : 'text-slate-500'}`}
                    >
                      Flat
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscountType('percent')}
                      className={`px-1.5 py-0.5 rounded cursor-pointer ${discountType === 'percent' ? 'bg-white text-[#7C3AED] shadow-xs' : 'text-slate-500'}`}
                    >
                      %
                    </button>
                  </div>
                </div>
                <input
                  id="ig-discount"
                  type="number"
                  min="0"
                  placeholder={discountType === 'percent' ? '0%' : '0.00'}
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/50 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                />
              </div>
            </div>

            {/* Notes / Terms */}
            <div className="pt-2 border-t border-slate-100">
              <label htmlFor="ig-notes" className="block text-xs font-semibold text-slate-700 mb-1">Notes / Payment Terms (Optional)</label>
              <input
                id="ig-notes"
                type="text"
                placeholder="Thank you for your business!"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-[#7C3AED]"
              />
            </div>
          </div>

          <div className="bg-purple-50/70 border border-purple-200/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-700 leading-relaxed">
              Want automatic UPI QR codes, thermal receipt printing, barcode scanning, and offline shop records?
            </p>
            <Link
              to="/download"
              className="shrink-0 px-4 py-2 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold text-center transition-colors"
            >
              Get Invio Desktop Free →
            </Link>
          </div>
        </div>
      </div>

      {/* Right Live Invoice Preview (Screen) */}
      <aside className="w-full lg:w-80 xl:w-96 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden text-xs no-print print:hidden">
        <div className="w-full h-14 px-5 border-b border-slate-200 shrink-0 flex items-center justify-between bg-white">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Live Invoice Preview</h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono font-semibold">{invoiceDate}</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="mb-3 pb-2.5 border-b border-slate-100 flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5 min-w-0">
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt={sellerName || 'Business logo'}
                  className="size-10 rounded object-contain shrink-0 border border-slate-100 bg-white"
                />
              )}
              <div className="min-w-0">
                <div className="font-bold text-slate-900 truncate">{sellerName || 'Your Business'}</div>
                {sellerAddress && <div className="text-[10px] text-slate-500 truncate">{sellerAddress}</div>}
                {sellerGstin && <div className="text-[10px] font-mono text-slate-500">GSTIN: {sellerGstin}</div>}
              </div>
            </div>
            <div className="text-right shrink-0 text-[10px] text-slate-500 font-mono">
              <div>{invoiceDate}</div>
            </div>
          </div>

          <div className="mb-3 pb-2 border-b border-slate-100 text-[11px] text-slate-600">
            <div>
              Bill To: <strong className="text-slate-900">{customerName || 'Customer'}</strong>
            </div>
          </div>

          <div className="space-y-1.5 pb-3 border-b border-slate-100">
            {items.map((item) => {
              const lineTotal = Math.max(0, Number(item.qty) || 0) * Math.max(0, Number(item.price) || 0);
              return (
                <div key={item.id} className="flex justify-between gap-2 text-xs">
                  <span className="text-slate-700 truncate">
                    {item.name || 'Item'} <span className="text-slate-400">×{item.qty || 0}</span>
                  </span>
                  <strong className="text-slate-900 shrink-0">{fmt(lineTotal)}</strong>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-1.5 pt-3 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <strong className="text-slate-900">{fmt(summary.subtotal)}</strong>
            </div>
            {summary.disc > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount{discountType === 'percent' ? ` (${discount || 0}%)` : ''}:</span>
                <strong>−{fmt(summary.disc)}</strong>
              </div>
            )}
            {currency === 'INR' && taxRate > 0 ? (
              taxMode === 'intra' ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST ({taxRate / 2}%):</span>
                    <strong className="text-slate-900">{fmt(summary.cgst)}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST ({taxRate / 2}%):</span>
                    <strong className="text-slate-900">{fmt(summary.sgst)}</strong>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-600">
                  <span>IGST ({taxRate}%):</span>
                  <strong className="text-slate-900">{fmt(summary.igst)}</strong>
                </div>
              )
            ) : (
              <div className="flex justify-between text-slate-600">
                <span>{taxMeta.taxName} ({taxRate}%):</span>
                <strong className="text-slate-900 tabular-nums">{fmt(summary.tax)}</strong>
              </div>
            )}
          </div>

          {notes && (
            <div className="mt-6 pt-3 border-t border-slate-100 text-[10px] text-slate-500 italic">
              {notes}
            </div>
          )}
        </div>

        <div className="shrink-0 p-4 border-t border-slate-100 bg-white relative">
          <div className="p-3.5 bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl mb-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-900 block font-mono">Total Amount</span>
              <span className="text-2xl font-black text-[#7C3AED] font-heading leading-tight">{fmt(summary.total)}</span>
            </div>
          </div>

          {sendMenuOpen && (
            <div className="mb-2.5 p-2 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleShareInvoiceImage}
                className="w-full py-1.5 px-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold text-center transition-colors cursor-pointer"
              >
                Share / Send JPEG Image
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(buildInvoiceShareText())}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void copyCanvasImage(renderInvoiceCanvas, `invoice-${invoiceDate}.jpg`);
                  setSendMenuOpen(false);
                }}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold text-center transition-colors"
              >
                WhatsApp (Copies Image)
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(`Invoice from ${sellerName || 'Business'} (${invoiceDate})`)}&body=${encodeURIComponent(buildInvoiceShareText())}`}
                onClick={() => {
                  void downloadCanvasJpeg(renderInvoiceCanvas, `invoice-${invoiceDate}.jpg`);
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
              onClick={copyInvoiceJpeg}
              className="py-2.5 px-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
              <span>{copied || 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSendMenuOpen((v) => !v)}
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
      </aside>

      {/* Exact A4 Print Sheet (Matches Desktop App PrintableInvoice A4 UI) */}
      <article className="hidden print:block printable-a4-target" aria-label="Tax Invoice A4">
        <style>{`
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
        `}</style>
        <div className="w-full min-h-[1040px] flex flex-col justify-between text-slate-900 bg-white">
          <div>
            <header className="a4-print-header flex items-start justify-between gap-6 pb-4 mb-5 border-b border-dashed border-slate-300">
              <div className="flex items-start gap-3">
                {logoUrl && (
                  <img
                    src={logoUrl}
                    alt={sellerName || 'Business logo'}
                    className="size-[52px] object-contain shrink-0"
                  />
                )}
                <div>
                  <h1 className="text-lg font-bold text-slate-900 tracking-tight">{sellerName || 'Your Business'}</h1>
                  {sellerAddress && <p className="text-[10px] text-slate-600 mt-1">{sellerAddress}</p>}
                  {sellerGstin && (
                    <p className="text-[10px] text-slate-600 mt-0.5">
                      {taxMeta.taxName === 'GST' ? 'GSTIN' : `${taxMeta.taxName} ID`}: {sellerGstin}
                    </p>
                  )}
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-xl font-extrabold tracking-wider text-slate-900">TAX INVOICE</h2>
                <div className="text-xs font-bold font-mono text-slate-900 mt-1">
                  Invoice No: <strong>{invoiceNumber}</strong>
                </div>
              </div>
            </header>

            <section className="grid grid-cols-2 gap-6 mb-5">
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">BILL TO</h3>
                <strong className="block text-sm font-mono font-bold text-slate-900">{customerName || 'Walk-in Customer'}</strong>
              </div>
              <div className="text-right flex flex-col items-end gap-1">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">INVOICE DETAILS</h3>
                <div className="text-xs text-slate-600">
                  Date: <strong className="font-mono text-slate-900">{invoiceDate}</strong>
                </div>
                <div className="text-xs text-slate-600">
                  Currency: <strong className="font-mono text-slate-900">{currency}</strong>
                </div>
              </div>
            </section>

            <table className="w-full text-xs border-collapse mb-5">
              <thead>
                <tr className="border-y border-dashed border-slate-300 text-slate-600">
                  <th className="py-2 px-1 text-center w-8 text-[10px] font-bold uppercase">#</th>
                  <th className="py-2 px-1 text-left text-[10px] font-bold uppercase">ITEM &amp; DESCRIPTION</th>
                  <th className="py-2 px-1 text-center w-14 text-[10px] font-bold uppercase">QTY</th>
                  <th className="py-2 px-1 text-right w-24 text-[10px] font-bold uppercase">RATE</th>
                  <th className="py-2 px-1 text-right w-16 text-[10px] font-bold uppercase">{taxMeta.taxName.toUpperCase()}</th>
                  <th className="py-2 px-1 text-right w-28 text-[10px] font-bold uppercase">AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const qty = Math.max(0, Number(item.qty) || 0);
                  const price = Math.max(0, Number(item.price) || 0);
                  return (
                    <tr key={item.id} className="border-b border-dashed border-slate-300 text-slate-900">
                      <td className="py-2 px-1 text-center font-mono">{idx + 1}</td>
                      <td className="py-2 px-1 font-mono font-bold">{item.name || 'Item'}</td>
                      <td className="py-2 px-1 text-center font-mono">{qty}</td>
                      <td className="py-2 px-1 text-right font-mono">{fmt(price)}</td>
                      <td className="py-2 px-1 text-right font-mono">{taxRate ? `${taxRate}%` : '-'}</td>
                      <td className="py-2 px-1 text-right font-mono font-bold">{fmt(qty * price)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <section className="grid grid-cols-12 gap-6 mb-6 pb-4 border-b border-dashed border-slate-300">
              <div className="col-span-7" />
              <div className="col-span-5 flex flex-col gap-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <strong className="font-mono text-slate-900">{fmt(summary.subtotal)}</strong>
                </div>
                {summary.disc > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount{discountType === 'percent' ? ` (${discount || 0}%)` : ''}</span>
                    <strong className="font-mono">-{fmt(summary.disc)}</strong>
                  </div>
                )}
                {currency === 'INR' && taxRate > 0 ? (
                  taxMode === 'intra' ? (
                    <>
                      <div className="flex justify-between text-slate-600">
                        <span>CGST ({taxRate / 2}%):</span>
                        <strong className="font-mono text-slate-900">{fmt(summary.cgst)}</strong>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>SGST ({taxRate / 2}%):</span>
                        <strong className="font-mono text-slate-900">{fmt(summary.sgst)}</strong>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-slate-600">
                      <span>IGST ({taxRate}%):</span>
                      <strong className="font-mono text-slate-900">{fmt(summary.igst)}</strong>
                    </div>
                  )
                ) : (
                  <div className="flex justify-between text-slate-600">
                    <span>{taxMeta.taxName} ({taxRate}%):</span>
                    <strong className="font-mono text-slate-900">{fmt(summary.tax)}</strong>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 mt-1 border-t border-dashed border-slate-300 text-sm font-bold text-slate-900">
                  <span>GRAND TOTAL</span>
                  <strong className="font-mono">{fmt(summary.total)}</strong>
                </div>
                <div className="mt-3 pt-2 border-t border-dashed border-slate-300 text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">AMOUNT IN WORDS</span>
                  <p className="text-xs font-semibold font-mono text-slate-900 mt-1">{amountInWords(summary.total, currency)}</p>
                </div>
              </div>
            </section>

            {notes && (
              <div className="mt-6 mb-4 text-xs text-slate-600 italic">
                {notes}
              </div>
            )}
          </div>

          <footer className="pt-4 pb-2 flex justify-end items-center text-[10px] text-slate-500">
            <span>Generated with <strong>Invio</strong> • https://invio.timrio.com</span>
          </footer>
        </div>
      </article>
    </div>
  );
}
