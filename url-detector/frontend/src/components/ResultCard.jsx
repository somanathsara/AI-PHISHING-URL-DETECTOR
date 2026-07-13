import { useState } from 'react';
import { Copy, Check, FileDown, Lock, Unlock, Globe, Link2, AlignJustify, Ban } from 'lucide-react';
import { jsPDF } from 'jspdf';

const RATING_STYLES = {
  Safe: {
    ring: 'ring-signal-safe/40',
    text: 'text-signal-safe',
    bg: 'bg-signal-safe/10',
    dot: 'bg-signal-safe',
    label: 'SAFE',
  },
  Suspicious: {
    ring: 'ring-signal-suspicious/40',
    text: 'text-signal-suspicious',
    bg: 'bg-signal-suspicious/10',
    dot: 'bg-signal-suspicious',
    label: 'SUSPICIOUS',
  },
  Dangerous: {
    ring: 'ring-signal-dangerous/40',
    text: 'text-signal-dangerous',
    bg: 'bg-signal-dangerous/10',
    dot: 'bg-signal-dangerous',
    label: 'DANGEROUS',
  },
};

function CheckRow({ icon: Icon, label, value, warn }) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--border)] py-2 text-sm last:border-0">
      <span className="flex items-center gap-2 text-[var(--text-muted)]">
        <Icon size={14} />
        {label}
      </span>
      <span className={warn ? 'font-medium text-signal-dangerous' : 'font-medium text-[var(--text)]'}>{value}</span>
    </div>
  );
}

export default function ResultCard({ result }) {
  const [copied, setCopied] = useState(false);
  if (!result) return null;

  const style = RATING_STYLES[result.rating] || RATING_STYLES.Suspicious;
  const { checks } = result;

  const handleCopy = async () => {
    const summary = `URL: ${result.normalizedUrl}\nRating: ${result.rating}\nRisk score: ${result.riskScore}/100\nReasons: ${result.reasons.join('; ')}`;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('URL Detector — Scan Report', 14, 18);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 25);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('URL', 14, 38);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(doc.splitTextToSize(result.normalizedUrl, 180), 14, 45);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(`Rating: ${result.rating}`, 14, 60);
    doc.text(`Risk score: ${result.riskScore} / 100`, 14, 68);

    doc.setFont('helvetica', 'bold');
    doc.text('Reasons', 14, 80);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    let y = 87;
    result.reasons.forEach((r) => {
      const lines = doc.splitTextToSize(`• ${r}`, 180);
      doc.text(lines, 14, y);
      y += lines.length * 6;
    });

    doc.save('url-scan-report.pdf');
  };

  return (
    <div
      className={`animate-fade-up rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 ring-1 ${style.ring} sm:p-6`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className={`inline-flex items-center gap-2 rounded-full ${style.bg} px-3 py-1 text-xs font-bold tracking-wide ${style.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {style.label}
          </div>
          <p className="mt-3 break-all font-mono text-sm text-[var(--text)]">{result.normalizedUrl}</p>
        </div>

        <div className="flex flex-col items-end">
          <span className={`font-mono text-4xl font-bold ${style.text}`}>{result.riskScore}</span>
          <span className="text-xs text-[var(--text-muted)]">risk score / 100</span>
        </div>
      </div>

      {/* risk meter */}
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className={`h-full ${style.dot} transition-all duration-700`}
          style={{ width: `${result.riskScore}%` }}
        />
      </div>

      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <div>
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Signal checks
          </h4>
          <CheckRow icon={checks.isHttps ? Lock : Unlock} label="HTTPS" value={checks.isHttps ? 'Yes' : 'No'} warn={!checks.isHttps} />
          <CheckRow icon={Globe} label="IP-based host" value={checks.isIpAddress ? 'Yes' : 'No'} warn={checks.isIpAddress} />
          <CheckRow icon={Link2} label="Shortener" value={checks.isShortened ? 'Yes' : 'No'} warn={checks.isShortened} />
          <CheckRow
            icon={AlignJustify}
            label="Subdomains"
            value={checks.subdomainCount}
            warn={checks.excessiveSubdomains}
          />
          <CheckRow icon={AlignJustify} label="URL length" value={`${checks.urlLength} chars`} warn={checks.isLongUrl} />
          <CheckRow icon={Ban} label="Blacklisted" value={checks.isBlacklisted ? 'Yes' : 'No'} warn={checks.isBlacklisted} />
        </div>

        <div>
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Why</h4>
          <ul className="space-y-1.5">
            {result.reasons.map((reason, i) => (
              <li key={i} className="flex gap-2 text-sm text-[var(--text)]">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--text-muted)]" />
                {reason}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy result'}
        </button>
        <button
          onClick={handleDownloadPdf}
          className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          <FileDown size={13} />
          Download PDF
        </button>
      </div>
    </div>
  );
}
