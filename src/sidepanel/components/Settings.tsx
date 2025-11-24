import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Key, User, FileText, Trash2, ShieldAlert, Save } from 'lucide-react';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface AccordionItemProps {
  title: string;
  icon: React.ElementType;
  isOpen: boolean;
  onClick: () => void;
  children?: React.ReactNode;
  badge?: React.ReactNode;
}

// Reusable Accordion Item
const AccordionItem: React.FC<AccordionItemProps> = ({ 
  title, 
  icon: Icon, 
  isOpen, 
  onClick, 
  children,
  badge
}) => {
  return (
    <div className="border border-slate-200 rounded-lg bg-white overflow-hidden transition-all duration-200 shadow-sm">
      <button 
        onClick={onClick}
        className="w-full flex items-center justify-between p-4 bg-white hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-md ${isOpen ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
            <Icon size={18} />
          </div>
          <span className="font-medium text-slate-700 text-sm">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {badge}
          {isOpen ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
        </div>
      </button>
      
      {isOpen && (
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          {children}
        </div>
      )}
    </div>
  );
};

export const Settings: React.FC = () => {
  const [openSection, setOpenSection] = useState<string | null>('api');
  const [apiKey, setApiKey] = useState('sk-proj-....................');
  
  const toggleSection = (id: string) => {
    setOpenSection(openSection === id ? null : id);
  };

  return (
    <div className="h-full bg-slate-50 overflow-y-auto p-4 space-y-3">
      
      {/* 1. API Keys */}
      <AccordionItem 
        title="API Keys" 
        icon={Key} 
        isOpen={openSection === 'api'} 
        onClick={() => toggleSection('api')}
        badge={<div className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></div>}
      >
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Google Gemini API Key</label>
            <div className="relative">
              <input 
                type="password" 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full pl-3 pr-10 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-600 bg-white font-mono"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Your key is stored locally in your browser storage.
          </p>
          <div className="pt-2">
            <Button size="sm" variant="secondary" className="w-full">Update Key</Button>
          </div>
        </div>
      </AccordionItem>

      {/* 2. Identity */}
      <AccordionItem 
        title="Identity" 
        icon={User} 
        isOpen={openSection === 'identity'} 
        onClick={() => toggleSection('identity')}
      >
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Full Name</label>
            <input type="text" defaultValue="Yugan Smith" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Email Address</label>
            <input type="email" defaultValue="yugan@example.com" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">LinkedIn URL</label>
            <input type="text" defaultValue="linkedin.com/in/yugan" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div className="pt-2 flex justify-end">
             <Button size="sm" variant="primary" className="gap-2">
                <Save size={14} /> Save Changes
             </Button>
          </div>
        </div>
      </AccordionItem>

      {/* 3. Profiles */}
      <AccordionItem 
        title="Profiles (CVs)" 
        icon={FileText} 
        isOpen={openSection === 'profiles'} 
        onClick={() => toggleSection('profiles')}
        badge={<Badge variant="outline">2 Active</Badge>}
      >
        <div className="space-y-3">
          {/* File Card 1 */}
          <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg group hover:border-blue-300 transition-colors">
            <div className="flex items-center gap-3">
              <div className="bg-red-50 p-2 rounded">
                 <FileText size={16} className="text-red-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700">Yugan_QA_CV.pdf</p>
                <p className="text-[10px] text-slate-400">Default for QA Roles</p>
              </div>
            </div>
            <button className="text-slate-400 hover:text-red-500 transition-colors p-1">
              <Trash2 size={14} />
            </button>
          </div>

          {/* File Card 2 */}
          <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg group hover:border-blue-300 transition-colors">
            <div className="flex items-center gap-3">
              <div className="bg-red-50 p-2 rounded">
                 <FileText size={16} className="text-red-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700">Yugan_Dev_CV.pdf</p>
                <p className="text-[10px] text-slate-400">Backup for Dev Roles</p>
              </div>
            </div>
            <button className="text-slate-400 hover:text-red-500 transition-colors p-1">
              <Trash2 size={14} />
            </button>
          </div>

          <Button size="sm" variant="secondary" className="w-full border-dashed">
            + Upload New CV
          </Button>
        </div>
      </AccordionItem>

      {/* 4. Danger Zone */}
      <div className="border border-red-200 bg-red-50 rounded-lg p-4 mt-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="text-red-600 mt-0.5" size={18} />
          <div className="flex-1">
             <h3 className="text-sm font-semibold text-red-800">Danger Zone</h3>
             <p className="text-xs text-red-600 mt-1 mb-3">
               This will remove all local data, API keys, and cached resume parses.
             </p>
             <Button variant="destructive" size="sm" className="w-full">
               Reset All Data
             </Button>
          </div>
        </div>
      </div>

    </div>
  );
};