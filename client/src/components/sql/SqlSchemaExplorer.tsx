import React, { useState, useEffect } from 'react';
import { Database, Table2, Eye, KeyRound, Link2 } from 'lucide-react';
import type { SqlSchemaResponse } from '../../lib/api';

interface SqlSchemaExplorerProps {
  schemaData: SqlSchemaResponse;
  onInspectDb: (dbName: string) => void;
  onRunQuickSql?: (sql: string) => void;
  compact?: boolean;
}

export const SqlSchemaExplorer: React.FC<SqlSchemaExplorerProps> = ({
  schemaData,
  onInspectDb,
  onRunQuickSql,
  compact = false
}) => {
  const tableNames = Object.keys(schemaData.schema || {});
  const [selectedTable, setSelectedTable] = useState(tableNames[0] || '');
  const [showSampleRows, setShowSampleRows] = useState(true);

  useEffect(() => {
    const names = Object.keys(schemaData.schema || {});
    if (names.length > 0 && !names.includes(selectedTable)) {
      setSelectedTable(names[0]);
    }
  }, [schemaData.inspectedDb, schemaData.schema, selectedTable]);

  const currentDbMeta = schemaData.databases.find(db => db.name === schemaData.inspectedDb);
  const currentTableInfo = selectedTable ? schemaData.schema[selectedTable] : null;

  return (
    <div className={`rounded-lg bg-miku-solid ${compact ? 'p-4 space-y-3.5' : 'p-5 sm:p-6 space-y-5'}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-miku-border">
        <div>
          <h3 className="text-base font-bold text-miku-text flex items-center gap-2">
            <Database size={16} aria-hidden="true" className="text-miku-primary" />
            <span>
              {compact
                ? `Referensi Cepat Skema: ${schemaData.inspectedDb}`
                : 'Inspektor 10 Database & Relasi Tabel'}
            </span>
          </h3>
          {currentDbMeta && (
            <p className="text-[13px] text-miku-muted mt-0.5">{currentDbMeta.description}</p>
          )}
        </div>

        {onRunQuickSql && schemaData.activeDb !== schemaData.inspectedDb && (
          <button
            type="button"
            onClick={() => onRunQuickSql(`USE ${schemaData.inspectedDb};`)}
            className="miku-press min-h-[44px] self-start sm:self-center px-4 rounded-lg bg-miku-primary text-miku-on-primary text-xs font-mono font-semibold hover:opacity-90 shrink-0"
          >
            Jalankan USE {schemaData.inspectedDb};
          </button>
        )}
      </div>

      {!compact && (
        <div className="space-y-2">
          <div className="text-[13px] font-medium text-miku-muted">
            Pilih database untuk diinspeksi ({schemaData.databases.length} database tersedia):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {schemaData.databases.map(db => {
              const isInspected = db.name === schemaData.inspectedDb;
              const isActive = db.name === schemaData.activeDb;
              return (
                <button
                  key={db.name}
                  type="button"
                  aria-pressed={isInspected}
                  onClick={() => onInspectDb(db.name)}
                  className={`miku-press min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-lg text-xs font-mono transition-colors ${
                    isInspected
                      ? 'bg-miku-primary text-miku-on-primary font-bold'
                      : 'bg-miku-chip text-miku-text hover:bg-miku-elevated'
                  }`}
                >
                  <span>{db.name}</span>
                  {db.isPrimaryExamDb && (
                    <span
                      className={`text-xs font-sans font-semibold px-1.5 py-0.5 rounded-md ${
                        isInspected
                          ? 'bg-miku-on-primary/20 text-miku-on-primary'
                          : 'bg-miku-primary-container text-miku-on-primary-container'
                      }`}
                    >
                      Ujian
                    </span>
                  )}
                  {isActive && (
                    <span
                      className={`text-xs font-sans font-semibold px-1.5 py-0.5 rounded-md ${
                        isInspected
                          ? 'bg-miku-on-primary/20 text-miku-on-primary'
                          : 'bg-miku-mint-bg text-miku-mint'
                      }`}
                    >
                      Aktif
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {schemaData.relationships && schemaData.relationships.length > 0 && (
        <div className="rounded-lg bg-miku-chip p-3.5 space-y-2">
          <div className="text-[13px] font-semibold text-miku-primary flex items-center gap-1.5">
            <Link2 size={14} aria-hidden="true" />
            <span>Peta Relasi Kunci (Foreign Key -&gt; Primary Key)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {schemaData.relationships.map((rel, idx) => (
              <div key={idx} className="rounded-md bg-miku-solid px-3 py-2.5 text-xs space-y-0.5">
                <div className="font-mono font-semibold text-miku-text">
                  {rel.from} -&gt; {rel.to}
                </div>
                <div className="text-miku-muted">{rel.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {tableNames.map(name => {
          const info = schemaData.schema[name];
          const isSelected = selectedTable === name;
          const isView = info.type === 'view';
          return (
            <button
              key={name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedTable(name)}
              className={`miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-mono transition-colors ${
                isSelected
                  ? 'bg-miku-primary-container text-miku-on-primary-container font-bold'
                  : 'bg-miku-chip text-miku-text hover:bg-miku-elevated'
              }`}
            >
              {isView ? (
                <Eye size={13} aria-hidden="true" />
              ) : (
                <Table2 size={13} aria-hidden="true" />
              )}
              <span>
                {name} ({info.count})
              </span>
              {isView && (
                <span className="text-xs font-sans font-semibold px-1.5 py-0.5 rounded-md bg-miku-primary text-miku-on-primary">
                  VIEW
                </span>
              )}
            </button>
          );
        })}
      </div>

      {currentTableInfo && (
        <div className="space-y-4">
          {currentTableInfo.viewSql && (
            <div className="rounded-lg bg-[#16171C] p-3.5 space-y-1">
              <div className="text-xs font-semibold text-miku-primary">Definisi SQL VIEW:</div>
              <pre className="font-mono text-xs text-[#E2E4E9] overflow-x-auto whitespace-pre-wrap">
                <code>{currentTableInfo.viewSql}</code>
              </pre>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] font-mono border-collapse">
              <thead className="text-miku-muted border-b border-miku-border">
                <tr>
                  <th className="py-2.5 pr-4 font-sans font-medium">Kolom</th>
                  <th className="py-2.5 px-4 font-sans font-medium">Tipe</th>
                  <th className="py-2.5 px-4 font-sans font-medium">Kunci</th>
                  <th className="py-2.5 pl-4 font-sans font-medium">Null</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-miku-border text-miku-text">
                {currentTableInfo.columns.map(col => (
                  <tr key={col.name} className="hover:bg-miku-elevated/60 transition-colors">
                    <td className="py-2.5 pr-4 font-semibold">{col.name}</td>
                    <td className="py-2.5 px-4 text-miku-primary">{col.type}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex flex-wrap items-center gap-1">
                        {col.pk > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-miku-primary-container text-miku-on-primary-container text-xs font-sans font-semibold">
                            <KeyRound size={11} aria-hidden="true" />
                            PK
                          </span>
                        )}
                        {col.fk && (
                          <span className="px-2 py-0.5 rounded-md bg-miku-warning-bg text-miku-warning text-xs font-sans font-semibold">
                            FK
                          </span>
                        )}
                        {col.pk === 0 && !col.fk && <span className="text-miku-muted">-</span>}
                      </div>
                    </td>
                    <td className="py-2.5 pl-4 text-miku-muted">
                      {col.notnull === 1 ? 'NOT NULL' : 'YES'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {currentTableInfo.sampleRows && currentTableInfo.sampleRows.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-miku-muted">
                  Cuplikan Isi Tabel {selectedTable} (maks. 5 baris pertama)
                </span>
                <button
                  type="button"
                  onClick={() => setShowSampleRows(prev => !prev)}
                  className="miku-press min-h-[44px] px-3.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-[13px] font-semibold text-miku-primary"
                >
                  {showSampleRows ? 'Sembunyikan Data' : 'Tampilkan Data'}
                </button>
              </div>

              {showSampleRows && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px] font-mono border-collapse">
                    <thead className="text-miku-primary border-b border-miku-border">
                      <tr>
                        {currentTableInfo.columns.map(col => (
                          <th key={col.name} className="py-2 px-3 first:pl-0 last:pr-0 font-semibold whitespace-nowrap">
                            {col.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-miku-border text-miku-text">
                      {currentTableInfo.sampleRows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-miku-elevated/60 transition-colors">
                          {currentTableInfo.columns.map(col => (
                            <td key={col.name} className="py-2 px-3 first:pl-0 last:pr-0 whitespace-nowrap">
                              {row[col.name] !== null && row[col.name] !== undefined ? (
                                String(row[col.name])
                              ) : (
                                <span className="text-miku-muted italic">NULL</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
