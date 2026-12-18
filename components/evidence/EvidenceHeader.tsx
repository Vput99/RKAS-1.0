import React from 'react';
import { FileText, Upload, Image as ImageIcon } from 'lucide-react';
import { EvidenceTab } from './EvidenceTypes';

interface EvidenceHeaderProps {
  activeTab: EvidenceTab;
  setActiveTab: (tab: EvidenceTab) => void;
}

const TABS: { id: EvidenceTab; label: string; icon: typeof FileText }[] = [
  { id: 'templates', label: 'Template', icon: FileText },
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'album', label: 'Album', icon: ImageIcon },
];

const EvidenceHeader: React.FC<EvidenceHeaderProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-200/80">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Manajemen Bukti Digital
          </h2>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/70">
            Siap Audit
          </span>
        </div>
        <p className="text-sm text-slate-500">
          Automasi dokumen pendukung dan arsip bukti fisik transaksi BOSP/SIPLah.
        </p>
      </div>

      <div className="inline-flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 w-full sm:w-auto">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                isActive
                  ? 'bg-white text-teal-700 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <tab.icon size={15} className={isActive ? 'text-teal-600' : 'text-slate-500'} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default EvidenceHeader;
