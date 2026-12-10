import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Code2, Database } from 'lucide-react';
import { PHPSandbox } from '../components/PHPSandbox';
import { SQLSandbox } from '../components/SQLSandbox';
import { MikuCard, ScallopedBadge, MikuSegmentedControl } from '../components/MikuUI';

interface ToolPageProps {
  tool: 'php' | 'sql';
}

export const ToolPage: React.FC<ToolPageProps> = ({ tool }) => {
  const navigate = useNavigate();
  const isPhp = tool === 'php';

  return (
    <div className="space-y-6">
      {/* Top navigation & switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/"
          className="min-h-[44px] self-start inline-flex items-center gap-1.5 px-3.5 rounded-full bg-miku-card hover:bg-miku-elevated border border-miku-border-strong text-xs sm:text-sm font-medium text-miku-text transition-colors"
        >
          <ChevronLeft size={16} aria-hidden="true" className="text-miku-primary" />
          <span>Kembali ke Beranda</span>
        </Link>

        <MikuSegmentedControl
          ariaLabel="Pilih lingkungan sandbox"
          value={tool}
          onChange={next => navigate(`/tools/${next}`)}
          compact
          options={[
            { value: 'php', label: 'PHP Training', icon: <Code2 size={15} /> },
            { value: 'sql', label: 'SQL Sandbox', icon: <Database size={15} /> }
          ]}
        />
      </div>

      {/* Tool Overview Header */}
      <MikuCard className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0">
          <ScallopedBadge variant={isPhp ? 'primary' : 'brand'} size="lg">
            {isPhp ? <Code2 size={22} /> : <Database size={22} />}
          </ScallopedBadge>
          <div className="space-y-1.5 min-w-0">
            <div className="text-xs font-semibold text-miku-primary">
              {isPhp
                ? 'Praktikum Algoritma dan Pemrograman'
                : 'Praktikum Basis Data Relasional'}
            </div>
            <h1 className="text-[clamp(1.45rem,2.5vw,2rem)] font-extrabold tracking-tight text-miku-text leading-tight">
              {isPhp ? 'PHP Training & Code Runner' : 'SQL Sandbox & Skema Restoran'}
            </h1>
            <p className="text-sm text-miku-muted max-w-2xl leading-relaxed">
              {isPhp
                ? 'Jalankan kode PHP langsung di server latihan untuk memahami variabel, percabangan, perulangan, fungsi, dan pemrosesan form.'
                : 'Jalankan query DDL, DML, SELECT, JOIN, dan GROUP BY langsung pada skema database restoran tanpa perlu instalasi lokal.'}
            </p>
          </div>
        </div>

        <span className="self-start sm:self-center text-xs font-medium px-3.5 py-1.5 rounded-full bg-miku-chip text-miku-muted shrink-0">
          Terbuka tanpa login
        </span>
      </MikuCard>

      <div>{isPhp ? <PHPSandbox /> : <SQLSandbox />}</div>
    </div>
  );
};
