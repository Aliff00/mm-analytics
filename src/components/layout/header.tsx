import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { exportSnapshot, restoreSnapshot, clearAllData } from '@/storage/snapshot';
import { loadSampleData } from '@/storage/sample-data';
import { Dropzone } from '@/components/ingestion/dropzone';
import {
  Database,
  Download,
  Upload,
  Trash2,
  Cloud,
  Sparkles,
  X,
} from 'lucide-react';

interface HeaderProps {
  onOpenDriveModal: () => void;
  onImportComplete: (result: any) => void;
  totalTransactionsCount: number;
}

export function Header({
  onOpenDriveModal,
  onImportComplete,
  totalTransactionsCount,
}: HeaderProps) {
  const [iconError, setIconError] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    if (isDrawerOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen]);

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      try {
        const res = await restoreSnapshot(e.target.files[0]);
        setIsDrawerOpen(false);
        alert(`Snapshot restored successfully! Loaded ${res.restoredCount} transactions.`);
      } catch (err: any) {
        alert(`Failed to restore snapshot: ${err.message}`);
      }
      e.target.value = '';
    }
  };

  const handleClearData = async () => {
    if (window.confirm('Are you sure you want to delete all local transactions and budget configurations from your browser?')) {
      await clearAllData();
      setIsDrawerOpen(false);
    }
  };

  const handleLoadDemo = async () => {
    const count = await loadSampleData();
    setIsDrawerOpen(false);
    alert(`Loaded ${count} sample iOS Money Manager transactions across 3 months!`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 gap-4">
            {/* Logo & App Icon */}
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg overflow-hidden border border-slate-700 shadow-xs shrink-0 flex items-center justify-center bg-white text-slate-900">
                {!iconError ? (
                  <img
                    src="/icons/app-icon.png"
                    alt="mm-analytics icon"
                    className="w-full h-full object-contain p-0.5"
                    onError={() => setIconError(true)}
                  />
                ) : (
                  <span className="font-bold text-xs tracking-tighter text-slate-900">mm</span>
                )}
              </div>
              <span className="font-semibold text-sm text-slate-100 tracking-tight">mm-analytics</span>
            </div>

            {/* Single Data & Sync Drawer Trigger */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDrawerOpen(true)}
              className="text-xs"
            >
              <Database className="w-3.5 h-3.5 text-slate-400" />
              <span>Data</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Slide-over Data Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150"
            onClick={() => setIsDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <aside className="relative z-10 w-full max-w-sm bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">Data & Sync</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Import exports, sync cloud, or manage backups
                </p>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* 1. Import Excel */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Import Money Manager
                </div>
                <Dropzone
                  onImportComplete={(result) => {
                    setIsDrawerOpen(false);
                    onImportComplete(result);
                  }}
                />
              </div>

              {/* 2. Cloud Sync */}
              <div className="space-y-2 pt-4 border-t border-slate-800">
                <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Cloud Sync
                </div>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    onOpenDriveModal();
                  }}
                  className="w-full justify-start text-xs"
                >
                  <Cloud className="w-4 h-4 text-slate-400" />
                  <span>Google Drive Sync (BYOC)</span>
                </Button>
              </div>

              {/* 3. Local Snapshot Backup & Restore */}
              <div className="space-y-2 pt-4 border-t border-slate-800">
                <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Local Snapshot (.json)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportSnapshot()}
                    disabled={totalTransactionsCount === 0}
                    className="justify-center text-xs"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    <span>Backup</span>
                  </Button>

                  <input
                    ref={restoreInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleRestoreFile}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => restoreInputRef.current?.click()}
                    className="justify-center text-xs"
                  >
                    <Upload className="w-3.5 h-3.5 text-slate-400" />
                    <span>Restore</span>
                  </Button>
                </div>
              </div>

              {/* 4. Demo / Clear Local Data */}
              <div className="space-y-2 pt-4 border-t border-slate-800">
                <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Storage
                </div>
                {totalTransactionsCount === 0 ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLoadDemo}
                    className="w-full justify-start bg-amber-950/60 border-amber-800/70 text-amber-300 hover:bg-amber-900/60 text-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Load Sample Dataset</span>
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearData}
                    className="w-full justify-start text-rose-400 hover:text-rose-300 hover:bg-rose-950/60 border border-rose-900/50 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Local Data ({totalTransactionsCount.toLocaleString()} items)</span>
                  </Button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
