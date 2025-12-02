import React, { useState } from 'react';
import { ConnectionConfig, DbType } from '../types';
import { DEFAULT_PORT_MAP } from '../constants';
import { GoogleGenAI } from "@google/genai";
import { generateSchemaFromPrompt } from '../services/geminiService';

interface Props {
  onConnect: (config: ConnectionConfig) => void;
  onAiGenerate: (schema: any) => void;
  isLoading: boolean;
}

const ConnectionPanel: React.FC<Props> = ({ onConnect, onAiGenerate, isLoading }) => {
  const [config, setConfig] = useState<ConnectionConfig>({
    host: 'localhost',
    port: '3306',
    database: 'production_db',
    username: 'root',
    password: '',
    type: DbType.MySQL,
    ssl: false,
  });

  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'manual' | 'ai'>('manual');
  const [aiError, setAiError] = useState<string | null>(null);

  const handleTypeChange = (type: DbType) => {
    setConfig({ ...config, type, port: DEFAULT_PORT_MAP[type] });
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!process.env.API_KEY) {
        setAiError("API_KEY environment variable is not set. Cannot use AI features.");
        return;
    }
    setIsAiLoading(true);
    setAiError(null);
    try {
      const schema = await generateSchemaFromPrompt(aiPrompt);
      onAiGenerate(schema);
    } catch (err: any) {
      setAiError(err.message);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-850 p-6 rounded-lg border border-slate-700 shadow-xl">
      <div className="flex mb-6 border-b border-slate-700">
        <button
          className={`flex-1 pb-3 font-medium transition-colors ${activeTab === 'manual' ? 'text-emerald-450 border-b-2 border-emerald-450' : 'text-slate-400 hover:text-white'}`}
          onClick={() => setActiveTab('manual')}
        >
          Database Connection
        </button>
        <button
          className={`flex-1 pb-3 font-medium transition-colors ${activeTab === 'ai' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-slate-400 hover:text-white'}`}
          onClick={() => setActiveTab('ai')}
        >
          ✨ AI Simulator
        </button>
      </div>

      {activeTab === 'manual' ? (
        <form onSubmit={(e) => { e.preventDefault(); onConnect(config); }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Database Type</label>
              <select
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 focus:outline-none focus:border-emerald-500 text-sm"
                value={config.type}
                onChange={(e) => handleTypeChange(e.target.value as DbType)}
              >
                {Object.values(DbType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Port</label>
              <input
                type="text"
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 focus:outline-none focus:border-emerald-500 text-sm"
                value={config.port}
                onChange={(e) => setConfig({ ...config, port: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-sm text-slate-400 mb-1">Host / Server</label>
              <input
                type="text"
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 focus:outline-none focus:border-emerald-500 text-sm"
                value={config.host}
                onChange={(e) => setConfig({ ...config, host: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">SSL/TLS</label>
              <div className="flex items-center h-[38px]">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-emerald-500"
                  checked={config.ssl}
                  onChange={(e) => setConfig({ ...config, ssl: e.target.checked })}
                />
                <span className="ml-2 text-sm text-slate-300">Enable</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Database Name</label>
            <input
              type="text"
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 focus:outline-none focus:border-emerald-500 text-sm"
              value={config.database}
              onChange={(e) => setConfig({ ...config, database: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Username</label>
              <input
                type="text"
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 focus:outline-none focus:border-emerald-500 text-sm"
                value={config.username}
                onChange={(e) => setConfig({ ...config, username: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Password</label>
              <input
                type="password"
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 focus:outline-none focus:border-emerald-500 text-sm"
                value={config.password}
                onChange={(e) => setConfig({ ...config, password: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded transition-all flex items-center justify-center ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Testing Connection...
                </>
              ) : 'Connect & Scan'}
            </button>
          </div>
          <p className="text-xs text-slate-500 text-center mt-2">
            * Browser-side demo. Connects to a mock engine.
          </p>
        </form>
      ) : (
        <form onSubmit={handleAiSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Describe the database system you want to simulate. The AI will generate the schema and mock data for you.
            </label>
            <textarea
              className="w-full h-32 bg-slate-900 border border-slate-700 rounded px-3 py-2 focus:outline-none focus:border-purple-500 text-sm resize-none"
              placeholder="e.g., A library management system with books, authors, members, and loan history."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
            />
          </div>
          
          {aiError && (
             <div className="p-3 bg-red-900/30 border border-red-800 rounded text-red-300 text-xs">
                {aiError}
             </div>
          )}

          <div className="pt-4">
            <button
              type="submit"
              disabled={isAiLoading || !aiPrompt.trim()}
              className={`w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded transition-all flex items-center justify-center ${isAiLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
               {isAiLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating Simulation...
                </>
              ) : '✨ Generate & Connect'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ConnectionPanel;