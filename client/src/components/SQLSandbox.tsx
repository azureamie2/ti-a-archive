import React, { useState, useEffect, useCallback } from 'react';
import { Database, Play, RotateCcw, Table, Check, AlertCircle, Terminal } from 'lucide-react';
import { executeSqlQuery, fetchSqlSchema, resetSqlSandbox } from '../lib/api';
import { MikuCard, MikuStateCard } from './MikuUI';

const SAMPLE_QUERIES = [
  {
    title: '1. Semua Menu',
    sql: 'SELECT * FROM menu;'
  },
  {
    title: '2. Menu Tersedia <= 25rb',
    sql: "SELECT nama_menu, harga, status FROM menu WHERE status = 'Ada' AND harga <= 25000;"
  },
  {
    title: '3. Pelanggan Cilacap',
    sql: "SELECT id_pelanggan, nama, no_telepon, alamat FROM pelanggan WHERE alamat LIKE '%Cilacap%';"
  },
  {
    title: '4. Pesanan + Pelanggan (JOIN)',
    sql: `SELECT
  p.id_pesanan,
  c.nama AS nama_pelanggan,
  p.tgl_pesanan,
  p.total,
  p.status_pesanan
FROM pesanan p
JOIN pelanggan c ON p.id_pelanggan = c.id_pelanggan;`
  },
  {
    title: '5. Menu per Kategori (GROUP BY)',
    sql: `SELECT
  k.nama_kategori,
  COUNT(m.id_menu) AS total_menu,
  AVG(m.harga) AS rata_rata_harga
FROM kategori_menu k
JOIN menu m ON k.id_kategori = m.id_kategori
GROUP BY k.id_kategori;`
  }
];

interface SqlResult {
  success: boolean;
  isSelect?: boolean;
  columns?: string[];
  rows?: Record<string, unknown>[];
  count?: number;
  changes?: number;
  error?: string;
}

interface TableSchema {
  count: number;
  columns: { name: string; type: string; pk: number; notnull: number }[];
}

export const SQLSandbox: React.FC = () => {
  const [query, setQuery] = useState(SAMPLE_QUERIES[0].sql);
  const [result, setResult] = useState<SqlResult | null>(null);
  const [schema, setSchema] = useState<Record<string, TableSchema> | null>(null);
  const [schemaLoading, setSchemaLoading] = useState(true);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [selectedTable, setSelectedTable] = useState<string>('menu');
  const [executing, setExecuting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadSchema = useCallback(async () => {
    setSchemaLoading(true);
    setSchemaError(null);
    try {
      const data = await fetchSqlSchema();
      setSchema(data);
    } catch (err) {
      setSchemaError(err instanceof Error ? err.message : 'Gagal memuat skema database.');
    } finally {
      setSchemaLoading(false);
    }
  }, []);

  const handleRunQuery = useCallback(
    async (queryToRun?: string) => {
      const activeQuery = (queryToRun ?? query).trim();
      if (!activeQuery) return;
      setExecuting(true);
      setStatusMessage(null);

      try {
        const res = await executeSqlQuery(activeQuery);
        setResult(res);
        if (res.success && !res.isSelect) {
          setStatusMessage(`Query DML berhasil dijalankan: ${res.changes} baris terpengaruh.`);
          loadSchema();
        }
      } catch (err) {
        setResult({
          success: false,
          error: err instanceof Error ? err.message : 'Gagal menjalankan query.'
        });
      } finally {
        setExecuting(false);
      }
    },
    [query, loadSchema]
  );

  useEffect(() => {
    loadSchema();
    handleRunQuery(SAMPLE_QUERIES[0].sql);
  }, []);

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetSqlSandbox();
      setStatusMessage('Database Restoran berhasil dikembalikan ke data awal.');
      await loadSchema();
      setQuery(SAMPLE_QUERIES[0].sql);
      await handleRunQuery(SAMPLE_QUERIES[0].sql);
    } catch (err) {
      setStatusMessage(
        `Gagal mereset database: ${err instanceof Error ? err.message : 'kesalahan server'}`
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <MikuCard className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-miku-primary">
            <Database size={14} aria-hidden="true" />
            <span>Basis Data Restoran (SQLite)</span>
          </div>
          <h2 className="text-lg font-bold text-miku-text">
            Editor Query &amp; Inspektor Skema
          </h2>
          <p className="text-xs sm:text-sm text-miku-muted max-w-2xl">
            Pilih salah satu contoh query atau tulis perintah SQL sendiri, lalu tekan Ctrl+Enter atau tombol Jalankan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={resetting}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl bg-miku-chip hover:bg-miku-elevated border border-miku-border-strong text-xs sm:text-sm font-semibold text-miku-text transition-colors shrink-0 disabled:opacity-50"
        >
          <RotateCcw size={15} aria-hidden="true" className={resetting ? 'animate-spin' : ''} />
          <span>Reset Database</span>
        </button>
      </MikuCard>

      {/* Preset Query Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-miku-muted mr-1">Contoh query:</span>
        {SAMPLE_QUERIES.map((sq, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setQuery(sq.sql);
              handleRunQuery(sq.sql);
            }}
            className="min-h-[44px] px-3.5 rounded-2xl text-xs font-medium bg-miku-card hover:bg-miku-elevated border border-miku-border-strong hover:border-miku-primary text-miku-text transition-colors"
          >
            {sq.title}
          </button>
        ))}
      </div>

      {/* SQL Editor */}
      <MikuCard className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-miku-border bg-miku-elevated">
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-miku-muted">
            <Terminal size={15} aria-hidden="true" className="text-miku-primary" />
            <label htmlFor="sql-editor-textarea">Editor SQL (Ctrl + Enter)</label>
          </div>
          <button
            type="button"
            onClick={() => handleRunQuery()}
            disabled={executing}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-2xl bg-miku-primary text-miku-on-primary font-bold text-xs sm:text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Play size={14} aria-hidden="true" fill="currentColor" />
            <span>{executing ? 'Menjalankan...' : 'Jalankan Query'}</span>
          </button>
        </div>

        <div className="p-4 bg-miku-code">
          <textarea
            id="sql-editor-textarea"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                handleRunQuery();
              }
            }}
            rows={5}
            spellCheck={false}
            className="w-full bg-transparent font-mono text-xs sm:text-sm text-[#DDE4E1] placeholder:text-[#899390] focus:outline-none resize-y leading-relaxed"
            placeholder="SELECT * FROM menu WHERE status = 'Ada';"
          />
        </div>

        {statusMessage && (
          <div
            role="status"
            className="px-4 py-3 bg-miku-primary-container border-t border-miku-border text-xs sm:text-sm text-miku-on-primary-container font-medium flex items-center gap-2"
          >
            <Check size={15} aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}
      </MikuCard>

      {/* Query Output */}
      {result && (
        <MikuCard className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-miku-border">
            <h3 className="text-sm sm:text-base font-bold text-miku-text flex items-center gap-2">
              <Table size={16} aria-hidden="true" className="text-miku-primary" />
              <span>Hasil Eksekusi</span>
            </h3>
            {result.success && result.isSelect && (
              <span className="text-xs font-mono text-miku-muted">
                {result.count} baris ditemukan
              </span>
            )}
          </div>

          {result.error && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-miku-error-bg border border-miku-error/40 text-miku-error text-xs sm:text-sm flex items-start gap-2.5"
            >
              <AlertCircle size={16} aria-hidden="true" className="shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Kesalahan sintaks SQL: </span>
                <span>{result.error}</span>
              </div>
            </div>
          )}

          {result.success && result.isSelect && result.columns && result.rows && (
            <div className="overflow-x-auto rounded-2xl border border-miku-border">
              <table className="w-full text-left text-xs sm:text-sm font-mono border-collapse">
                <thead className="bg-miku-chip text-miku-primary border-b border-miku-border">
                  <tr>
                    {result.columns.map(col => (
                      <th key={col} className="px-4 py-3 font-semibold whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-miku-border bg-miku-card text-miku-text">
                  {result.rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={result.columns.length}
                        className="px-4 py-8 text-center font-sans text-miku-muted"
                      >
                        Query valid, tetapi tidak ada baris data yang memenuhi kondisi.
                      </td>
                    </tr>
                  ) : (
                    result.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-miku-elevated transition-colors">
                        {result.columns!.map(col => (
                          <td key={col} className="px-4 py-2.5 whitespace-nowrap">
                            {row[col] !== null && row[col] !== undefined ? (
                              String(row[col])
                            ) : (
                              <span className="text-miku-muted italic">NULL</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </MikuCard>
      )}

      {/* Schema Inspector */}
      {schemaLoading ? (
        <MikuStateCard
          kind="loading"
          title="Memuat skema tabel..."
          description="Mengambil struktur kolom database restoran."
        />
      ) : schemaError ? (
        <MikuStateCard
          kind="error"
          title="Gagal memuat skema database"
          description={schemaError}
          actionLabel="Coba Lagi"
          onAction={loadSchema}
        />
      ) : (
        schema && (
          <MikuCard className="p-5 sm:p-6 space-y-4">
            <div className="pb-3 border-b border-miku-border">
              <h3 className="text-sm sm:text-base font-bold text-miku-text">
                Inspektor Skema Tabel Restoran
              </h3>
              <p className="text-xs text-miku-muted mt-0.5">
                Daftar tabel, kolom, kunci utama (PK), dan tipe data yang tersedia.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.keys(schema).map(tableName => {
                const selected = selectedTable === tableName;
                return (
                  <button
                    key={tableName}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedTable(tableName)}
                    className={`min-h-[44px] px-3.5 rounded-2xl text-xs font-mono border transition-colors ${
                      selected
                        ? 'bg-miku-primary text-miku-on-primary border-miku-primary font-bold'
                        : 'bg-miku-chip text-miku-text border-miku-border-strong hover:bg-miku-elevated'
                    }`}
                  >
                    {tableName} ({schema[tableName].count})
                  </button>
                );
              })}
            </div>

            {selectedTable && schema[selectedTable] && (
              <div className="overflow-x-auto rounded-2xl border border-miku-border">
                <table className="w-full text-left text-xs sm:text-sm font-mono border-collapse">
                  <thead className="bg-miku-chip text-miku-text border-b border-miku-border">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Kolom</th>
                      <th className="px-4 py-2.5 font-semibold">Tipe Data</th>
                      <th className="px-4 py-2.5 font-semibold">Kunci</th>
                      <th className="px-4 py-2.5 font-semibold">Null</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-miku-border bg-miku-card text-miku-text">
                    {schema[selectedTable].columns.map(col => (
                      <tr key={col.name} className="hover:bg-miku-elevated transition-colors">
                        <td className="px-4 py-2.5 font-semibold">{col.name}</td>
                        <td className="px-4 py-2.5 text-miku-primary">{col.type}</td>
                        <td className="px-4 py-2.5">
                          {col.pk === 1 ? (
                            <span className="px-2 py-0.5 rounded-full bg-miku-primary-container text-miku-on-primary-container text-[11px] font-bold">
                              PRIMARY KEY
                            </span>
                          ) : col.name.startsWith('id_') ? (
                            <span className="px-2 py-0.5 rounded-full bg-miku-warning-bg text-miku-warning text-[11px] font-semibold">
                              FOREIGN KEY
                            </span>
                          ) : (
                            <span className="text-miku-muted">-</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-miku-muted">
                          {col.notnull === 1 ? 'NOT NULL' : 'YES'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </MikuCard>
        )
      )}
    </div>
  );
};
