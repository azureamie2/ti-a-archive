import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Code2, Database, Sparkles, Terminal } from 'lucide-react';
import { PHPSandbox } from '../components/PHPSandbox';
import { SQLSandbox } from '../components/SQLSandbox';

interface ToolPageProps {
  tool: 'php' | 'sql';
}

export const ToolPage: React.FC<ToolPageProps> = ({ tool }) => {
  const isPhp = tool === 'php';

  return (
    <div className="space-y-6 py-6 sm:py-8">
      {/* Breadcrumb & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 text-xs font-medium border border-white/10 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Beranda</span>
          </Link>
          <span className="text-slate-600 text-xs">/</span>
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
            Universal Developer Tools
          </span>
        </div>

        {/* Quick tool switcher */}
        <div className="flex items-center gap-2 p-1 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
          <Link
            to="/tools/php"
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
              isPhp
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 size={13} />
            <span>PHP Training</span>
          </Link>
          <Link
            to="/tools/sql"
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
              !isPhp
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database size={13} />
            <span>SQL Sandbox</span>
          </Link>
        </div>
      </div>

      {/* Tool Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0e1422] p-6 sm:p-8 shadow-xl transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles size={12} />
              <span>{isPhp ? 'Praktikum Universal Algoritma & PHP' : 'Praktikum Universal Relational Database'}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-slate-100 dark:text-slate-100 light:text-slate-900 flex items-center gap-2.5">
              {isPhp ? (
                <>
                  <Code2 className="text-emerald-400" size={24} />
                  <span>PHP Interactive Code Playground</span>
                </>
              ) : (
                <>
                  <Database className="text-cyan-400" size={24} />
                  <span>SQL Database Sandbox & Live Query Runner</span>
                </>
              )}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              {isPhp
                ? 'Lingkungan eksekusi PHP interaktif langsung di peramban. Uji coba logika perulangan, percabangan, fungsi modular, dan manipulasi array secara instan.'
                : 'Sandbox database relasional SQL interaktif terstandarisasi. Jalankan sintaks DDL, DML, agregasi, subquery, dan relasi JOIN secara langsung.'}
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 font-mono text-[11px] text-slate-400">
            <Terminal size={14} className="text-emerald-400" />
            <span>Akses Bebas Tanpa Login</span>
          </div>
        </div>
      </div>

      {/* Interactive Tool Component */}
      <div className="pt-2">
        {isPhp ? <PHPSandbox /> : <SQLSandbox />}
      </div>
    </div>
  );
};
