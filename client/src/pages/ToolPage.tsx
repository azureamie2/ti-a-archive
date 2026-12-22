import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Code2, Database } from 'lucide-react';
import { PHPSandbox } from '../components/PHPSandbox';
import { SQLSandbox } from '../components/SQLSandbox';
import { MikuSegmentedControl } from '../components/MikuUI';
import type { User } from '../types';

interface ToolPageProps {
  tool: 'php' | 'sql';
  user?: User | null;
  onOpenAuth?: () => void;
  onPointsEarned?: (newTotalPoints: number) => void;
}

export const ToolPage: React.FC<ToolPageProps> = ({
  tool,
  user = null,
  onOpenAuth,
  onPointsEarned
}) => {
  const navigate = useNavigate();
  const isPhp = tool === 'php';

  return (
    <div className="space-y-5">
      <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-medium text-miku-text"
          >
            <ChevronLeft size={16} aria-hidden="true" className="text-miku-primary" />
            <span>Beranda</span>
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

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-miku-text leading-tight">
              {isPhp ? 'PHP Training & Code Runner' : 'SQL Training & Live-Exam Sandbox'}
            </h1>
            <p className="text-sm sm:text-[15px] text-miku-muted max-w-2xl leading-relaxed">
              {isPhp
                ? 'Jalankan kode PHP 8.5 langsung di server latihan untuk variabel, percabangan, perulangan, fungsi, dan form.'
                : 'Pelajari INNER, LEFT, RIGHT JOIN, VIEW, dan SUBQUERY lengkap dengan 30 soal ujian live pada db_toko dan 10 database praktikum.'}
            </p>
          </div>

          <span className="self-start md:self-center text-[13px] font-medium px-3 py-1.5 rounded-md bg-miku-chip text-miku-muted shrink-0">
            {isPhp ? 'Terbuka tanpa login' : 'Terminal pribadi (wajib login)'}
          </span>
        </div>
      </div>

      <div>
        {isPhp ? (
          <PHPSandbox user={user} onPointsEarned={onPointsEarned} />
        ) : (
          <SQLSandbox user={user} onOpenAuth={onOpenAuth} onPointsEarned={onPointsEarned} />
        )}
      </div>
    </div>
  );
};
