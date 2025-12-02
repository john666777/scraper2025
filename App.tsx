import React, { useState, useCallback } from 'react';
import ConnectionPanel from './components/ConnectionPanel';
import SchemaBrowser from './components/SchemaBrowser';
import LogTerminal from './components/LogTerminal';
import { ConnectionConfig, Schema, LogEntry, ExportConfig, ExportFormat } from './types';
import { connectAndFetchSchema } from './services/mockDbService';
import { generateDump } from './services/sqlGenerator';

// Simple unique ID generator
const uid = () => Math.random().toString(36).substr(2, 9);

export default function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [schema, setSchema] = useState<Schema | null>(null);
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [generatedOutput, setGeneratedOutput] = useState('');
  const [activeTab, setActiveTab] = useState<'config' | 'preview'>('config');

  const [exportConfig, setExportConfig] = useState<ExportConfig>({
    format: ExportFormat.SQL,
    includeCreate: true,
    includeInsert: true,
    includeDrop: true,
    compression: false
  });

  const addLog = (level: LogEntry['level'], message: string) => {
    const now = new Date();
    setLogs(prev => [...prev, {
      id: uid(),
      timestamp: now.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      level,
      message
    }]);
  };

  const handleConnect = async (config: ConnectionConfig) => {
    setIsConnecting(true);
    addLog('info', `Connecting to ${config.host}:${config.port} as ${config.username}...`);
    
    try {
      const fetchedSchema = await connectAndFetchSchema(config);
      setSchema(fetchedSchema);
      setSelectedTables(fetchedSchema.tables.map(t => t.name)); // Select all by default
      setIsConnected(true);
      addLog('success', `Connected successfully. Discovered ${fetchedSchema.tables.length} tables.`);
    } catch (err: any) {
      addLog('error', `Connection failed: ${err.message}`);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleAiGenerate = (generatedSchema: Schema) => {
    setSchema(generatedSchema);
    setSelectedTables(generatedSchema.tables.map(t => t.name));
    setIsConnected(true);
    addLog('success', 'AI Simulation environment generated successfully.');
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setSchema(null);
    setGeneratedOutput('');
    setLogs([]);
  };

  const toggleTable = (name: string) => {
    setSelectedTables(prev => 
      prev.includes(name) ? prev.filter(t => t !== name) : [...prev, name]
    );
  };

  const toggleAllTables = (select: boolean) => {
    if (schema) {
      setSelectedTables(select ? schema.tables.map(t => t.name) : []);
    }
  };

  const handleGenerateDump = useCallback(() => {
    if (!schema) return;
    
    addLog('info', 'Starting export process...');
    const tablesToExport = schema.tables.filter(t => selectedTables.includes(t.name));
    
    if (tablesToExport.length === 0) {
      addLog('warning', 'No tables selected for export.');
      return;
    }

    // Simulate processing time based on row count
    const totalRows = tablesToExport.reduce((acc, t) => acc + t.rowCount, 0);
    const processTime = Math.min(totalRows * 10, 2000); // Max 2s fake delay

    setTimeout(() => {
        const output = generateDump(tablesToExport, exportConfig);
        setGeneratedOutput(output);
        setActiveTab('preview');
        addLog('success', `Export generated. Size: ${(output.length / 1024).toFixed(2)} KB.`);
    }, 500);

  }, [schema, selectedTables, exportConfig]);

  const downloadFile = () => {
    if (!generatedOutput) return;
    const blob = new Blob([generatedOutput], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const ext = exportConfig.format === ExportFormat.SQL ? 'sql' : exportConfig.format === ExportFormat.JSON ? 'json' : 'csv';
    a.download = `dump_${new Date().toISOString().slice(0, 10)}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addLog('success', 'File downloaded successfully.');
  };

  // --------------------------------------------------------------------------
  // Render: Connection Screen
  // --------------------------------------------------------------------------
  if (!isConnected || !schema) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
           <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-900/10 rounded-full blur-[100px]"></div>
           <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[100px]"></div>
        </div>

        <div className="z-10 w-full max-w-4xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-slate-100 mb-2 tracking-tight">SQL Zenith Dumper</h1>
            <p className="text-slate-400">Secure Database Extraction & Migration Tool</p>
          </div>
          
          <ConnectionPanel onConnect={handleConnect} onAiGenerate={handleAiGenerate} isLoading={isConnecting} />
          
          <div className="mt-8 max-w-lg mx-auto">
            <LogTerminal logs={logs} />
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // Render: Main Application
  // --------------------------------------------------------------------------
  return (
    <div className="h-screen flex flex-col bg-slate-950 overflow-hidden">
      {/* Header */}
      <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center text-white font-bold">Z</div>
            <span className="font-semibold text-slate-200">SQL Zenith</span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-xs text-slate-400">
             Connected to: <span className="text-emerald-400 font-mono">MockDB_Instance_01</span>
          </div>
          <button 
            onClick={handleDisconnect}
            className="text-xs bg-red-900/30 text-red-400 border border-red-900/50 px-3 py-1.5 rounded hover:bg-red-900/50 transition-colors"
          >
            Disconnect
          </button>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <SchemaBrowser 
          schema={schema} 
          selectedTables={selectedTables} 
          onToggleTable={toggleTable}
          onSelectAll={toggleAllTables}
        />

        {/* Workspace */}
        <div className="flex-1 flex flex-col overflow-hidden relative bg-slate-950">
          
          {/* Tabs */}
          <div className="flex border-b border-slate-800 bg-slate-900/50">
            <button 
                onClick={() => setActiveTab('config')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'config' ? 'border-emerald-500 text-emerald-400 bg-slate-800/50' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
                Export Configuration
            </button>
            <button 
                onClick={() => setActiveTab('preview')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'preview' ? 'border-emerald-500 text-emerald-400 bg-slate-800/50' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
                Preview Output
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'config' && (
                <div className="max-w-3xl mx-auto space-y-8">
                    <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-800">
                        <h3 className="text-lg font-medium text-slate-200 mb-4 border-b border-slate-800 pb-2">Format Settings</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                             {[ExportFormat.SQL, ExportFormat.JSON, ExportFormat.CSV].map(fmt => (
                                 <label key={fmt} className={`flex items-center justify-center p-4 rounded border cursor-pointer transition-all ${exportConfig.format === fmt ? 'bg-emerald-900/20 border-emerald-500 text-emerald-400' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'}`}>
                                     <input 
                                        type="radio" 
                                        name="format" 
                                        className="hidden"
                                        checked={exportConfig.format === fmt}
                                        onChange={() => setExportConfig({...exportConfig, format: fmt})}
                                     />
                                     <span className="font-bold">{fmt}</span>
                                 </label>
                             ))}
                        </div>
                    </div>

                    {exportConfig.format === ExportFormat.SQL && (
                        <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-800">
                             <h3 className="text-lg font-medium text-slate-200 mb-4 border-b border-slate-800 pb-2">SQL Options</h3>
                             <div className="space-y-3">
                                 <label className="flex items-center space-x-3 cursor-pointer">
                                     <input type="checkbox" className="w-5 h-5 accent-emerald-500 rounded" checked={exportConfig.includeDrop} onChange={e => setExportConfig({...exportConfig, includeDrop: e.target.checked})} />
                                     <span className="text-slate-300">Add DROP TABLE statements</span>
                                 </label>
                                 <label className="flex items-center space-x-3 cursor-pointer">
                                     <input type="checkbox" className="w-5 h-5 accent-emerald-500 rounded" checked={exportConfig.includeCreate} onChange={e => setExportConfig({...exportConfig, includeCreate: e.target.checked})} />
                                     <span className="text-slate-300">Add CREATE TABLE statements</span>
                                 </label>
                                 <label className="flex items-center space-x-3 cursor-pointer">
                                     <input type="checkbox" className="w-5 h-5 accent-emerald-500 rounded" checked={exportConfig.includeInsert} onChange={e => setExportConfig({...exportConfig, includeInsert: e.target.checked})} />
                                     <span className="text-slate-300">Add INSERT INTO statements (Data)</span>
                                 </label>
                             </div>
                        </div>
                    )}

                    <div className="flex justify-end pt-4">
                        <button 
                            onClick={handleGenerateDump}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded shadow-lg shadow-emerald-900/50 transition-all flex items-center"
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                            Generate Dump
                        </button>
                    </div>
                </div>
            )}

            {activeTab === 'preview' && (
                <div className="h-full flex flex-col">
                     {!generatedOutput ? (
                         <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                             <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                             <p>No dump generated yet.</p>
                             <button onClick={() => setActiveTab('config')} className="mt-4 text-emerald-400 hover:underline">Go to Configuration</button>
                         </div>
                     ) : (
                         <>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-slate-300 font-mono text-sm">Preview ({exportConfig.format})</h3>
                                <button onClick={downloadFile} className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded text-sm border border-slate-700 transition-colors flex items-center">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                    Download File
                                </button>
                            </div>
                            <div className="flex-1 bg-slate-900 rounded border border-slate-800 overflow-hidden relative group">
                                <textarea 
                                    className="w-full h-full bg-transparent p-4 font-mono text-sm text-slate-300 resize-none focus:outline-none" 
                                    value={generatedOutput}
                                    readOnly
                                />
                            </div>
                         </>
                     )}
                </div>
            )}
          </div>

          {/* Bottom Console */}
          <div className="h-48 border-t border-slate-800 bg-slate-900 p-2 flex-shrink-0">
             <div className="text-xs text-slate-500 mb-1 px-1 font-mono uppercase tracking-wider">System Logs</div>
             <LogTerminal logs={logs} />
          </div>

        </div>
      </div>
    </div>
  );
}