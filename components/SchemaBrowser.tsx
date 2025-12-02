import React from 'react';
import { Schema, Table } from '../types';

interface Props {
  schema: Schema;
  selectedTables: string[];
  onToggleTable: (tableName: string) => void;
  onSelectAll: (select: boolean) => void;
}

const SchemaBrowser: React.FC<Props> = ({ schema, selectedTables, onToggleTable, onSelectAll }) => {
  const allSelected = schema.tables.length > 0 && selectedTables.length === schema.tables.length;

  return (
    <div className="h-full flex flex-col bg-slate-900 border-r border-slate-800 w-64 flex-shrink-0">
      <div className="p-4 border-b border-slate-800">
        <h2 className="text-slate-200 font-semibold mb-2">Schema Explorer</h2>
        <div className="flex items-center text-xs text-slate-400">
          <input
            type="checkbox"
            className="w-3.5 h-3.5 accent-emerald-500 mr-2 rounded"
            checked={allSelected}
            onChange={(e) => onSelectAll(e.target.checked)}
          />
          <span>Select All Tables</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          {schema.tables.map((table) => (
            <li key={table.name}>
              <label className={`flex items-center p-2 rounded cursor-pointer transition-colors ${selectedTables.includes(table.name) ? 'bg-slate-800' : 'hover:bg-slate-800/50'}`}>
                <input
                  type="checkbox"
                  className="w-3.5 h-3.5 accent-emerald-500 rounded"
                  checked={selectedTables.includes(table.name)}
                  onChange={() => onToggleTable(table.name)}
                />
                <div className="ml-2 overflow-hidden">
                  <div className="text-sm text-slate-200 truncate font-mono">{table.name}</div>
                  <div className="text-[10px] text-slate-500">{table.rowCount} rows • {table.columns.length} cols</div>
                </div>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <div className="p-3 border-t border-slate-800 text-xs text-slate-500">
        {schema.tables.length} tables found
      </div>
    </div>
  );
};

export default SchemaBrowser;