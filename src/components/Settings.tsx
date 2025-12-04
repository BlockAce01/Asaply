import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Key, User, FileText, Trash2, ShieldAlert, Save, Database, Lock, Unlock, CheckCircle2, ChevronLeft } from 'lucide-react';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { StorageService } from '../services/storage';
import { testApiKey } from '../services/api';
import { IdentityForm } from './IdentityForm';
import type { Identity, Persona } from '../types/schema';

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

interface SettingsProps {
  onBack?: () => void
}

export const Settings: React.FC<SettingsProps> = ({ onBack }) => {
  const [openSection, setOpenSection] = useState<string | null>('api');
  const [apiKey, setApiKey] = useState('');
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [storageStats, setStorageStats] = useState<{ usedBytes: number; quotaBytes: number } | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [activePersonaId, setActivePersonaId] = useState<string>('');
  const [isEditingIdentity, setIsEditingIdentity] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  useEffect(() => {
    loadData();
    loadApiKey();
    // Listen to storage changes and update UI in real-time
    const onStorageChanged = (changes: any, areaName: string) => {
      if (areaName !== 'local') return
      if (changes.personas || changes.identity || changes.settings) {
        loadData();
        loadApiKey();
      }
    }
    try {
      if (chrome && chrome.storage && chrome.storage.onChanged) {
        chrome.storage.onChanged.addListener(onStorageChanged)
      }
    } catch (error) {
      // some environments may not expose chrome.storage
    }
    return () => {
      try {
        if (chrome && chrome.storage && chrome.storage.onChanged) {
          chrome.storage.onChanged.removeListener(onStorageChanged)
        }
      } catch (err) { }
    }
  }, []);

  const loadData = async () => {
    try {
      const [stats, identityData, personasData, activeId] = await Promise.all([
        StorageService.getStorageUsage(),
        StorageService.getIdentity(),
        StorageService.getPersonas(),
        StorageService.getActivePersonaId()
      ]);
      
      setStorageStats(stats);
      setIdentity(identityData || null);
      setPersonas(personasData);
      setActivePersonaId(activeId || '');
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const loadApiKey = async () => {
    try {
      const key = await StorageService.getApiKey()
      if (key) setApiKey(key)
    } catch (error) {
      console.error('Failed to load API key', error)
    }
  }
  
  const toggleSection = (id: string) => {
    setOpenSection(openSection === id ? null : id);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleResetAll = async () => {
    if (!confirm('Are you sure you want to delete all data? This cannot be undone.')) {
      return;
    }
    
    setIsResetting(true);
    try {
      // Clear chrome.storage.local completely
      if (chrome?.storage?.local) {
        await chrome.storage.local.clear();
      }
      
      // Clear localStorage if used
      if (window?.localStorage) {
        window.localStorage.clear();
      }
      
      alert('All data cleared successfully. The extension will reload.');
      window.location.reload();
    } catch (error) {
      console.error('Error clearing storage:', error);
      alert('Failed to clear storage. Check console for details.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleToggleLock = async () => {
    if (!identity) return;
    
    setIsUnlocking(true);
    try {
      if (identity.isLocked) {
        if (confirm('Unlocking will allow you to edit your identity. Continue?')) {
          await StorageService.unlockIdentity();
          await loadData();
        }
      } else {
        await StorageService.lockIdentity();
        await loadData();
      }
    } catch (error) {
      console.error('Failed to toggle lock:', error);
      alert('Failed to update lock status');
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleDeletePersona = async (id: string) => {
    if (!confirm('Are you sure you want to delete this persona? This cannot be undone.')) {
      return;
    }
    
    try {
      await StorageService.deletePersona(id);
      await loadData();
    } catch (error: any) {
      console.error('Failed to delete persona:', error);
      alert(error.message || 'Failed to delete persona');
    }
  };

  const handleSetActivePersona = async (id: string) => {
    try {
      await StorageService.setActivePersona(id);
      await loadData();
    } catch (error) {
      console.error('Failed to set active persona:', error);
      alert('Failed to set active persona');
    }
  };

  const handleIdentitySaved = async () => {
    setIsEditingIdentity(false);
    await loadData();
  };

  const validateKey = (key: string) => {
    if (!key || key.trim().length === 0) return false
    // basic pattern: alphanumeric and - _
    const re = /^[A-Za-z0-9_-]{10,}$/
    return re.test(key.trim())
  }

  const handleSaveKey = async () => {
    if (!validateKey(apiKey)) {
      alert('Invalid API key format. Ensure it is non-empty and valid.')
      return
    }
    setIsSavingKey(true)
    try {
      await StorageService.setApiKey(apiKey)
      alert('API key saved.')
    } catch (error: any) {
      console.error('Failed to save API key', error)
      alert(error?.message || 'Failed to save API key')
    } finally {
      setIsSavingKey(false)
    }
  }

  const handleClearKey = async () => {
    if (!confirm('Clear API key from storage?')) return
    try {
      await StorageService.clearApiKey()
      setApiKey('')
      alert('API key cleared.')
    } catch (error) {
      console.error('Failed to clear api key', error)
      alert('Failed to clear API key')
    }
  }

  const handleTestKey = async () => {
    if (!validateKey(apiKey)) {
      alert('Enter a valid API key to test')
      return
    }
    setIsTestingKey(true)
    try {
      const res = await testApiKey(apiKey)
      if (res.ok) {
        alert('API key is valid and connection was successful.')
      } else {
        alert('Connection test failed: ' + (res.message || 'Unknown error'))
      }
    } catch (error) {
      console.error('Test error', error)
      alert('Failed to test API key')
    } finally {
      setIsTestingKey(false)
    }
  }

  return (
    <div className="h-full min-h-0 bg-slate-50 overflow-y-auto p-4 space-y-3">
      {/* Header: Back button + Title */}
      <div className="flex items-center gap-3">
        {onBack && (
          <button className="p-2 rounded-md hover:bg-slate-100" onClick={onBack} aria-label="Back">
            <ChevronLeft size={16} />
          </button>
        )}
        <h2 className="text-sm font-semibold text-slate-800">Settings</h2>
      </div>
      
      {/* Storage Stats */}
      {storageStats && (
        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm mb-2">
          <div className="flex items-center gap-2 mb-2">
            <Database size={14} className="text-slate-400" />
            <span className="text-xs font-medium text-slate-500 uppercase">Storage Usage</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mb-1">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-500" 
              style={{ width: `${Math.min((storageStats.usedBytes / (storageStats.quotaBytes || 5242880)) * 100, 100)}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>{formatBytes(storageStats.usedBytes)} used</span>
            <span>{storageStats.quotaBytes ? formatBytes(storageStats.quotaBytes) : 'Unlimited'} quota</span>
          </div>
        </div>
      )}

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
            {!validateKey(apiKey) && apiKey.length > 0 && (
              <p className="text-xs text-amber-600">Looks like the key has an invalid format. Make sure it only contains letters, numbers, dashes or underscores and is at least 10 characters.</p>
            )}
          <div className="pt-2 grid grid-cols-3 gap-2">
            <Button size="sm" variant="primary" className="col-span-1" onClick={handleSaveKey} loading={isSavingKey}>
              Save
            </Button>
            <Button size="sm" variant="secondary" className="col-span-1" onClick={handleTestKey} loading={isTestingKey}>
              Test Connection
            </Button>
            <Button size="sm" variant="destructive" className="col-span-1" onClick={handleClearKey}>
              Clear
            </Button>
          </div>
        </div>
      </AccordionItem>

      {/* 2. Identity */}
      <AccordionItem 
        title="Identity" 
        icon={User} 
        isOpen={openSection === 'identity'} 
        onClick={() => toggleSection('identity')}
        badge={
          identity?.isLocked ? (
            <div className="flex items-center gap-1 text-xs text-amber-600">
              <Lock size={12} />
              <span className="font-medium">Locked</span>
            </div>
          ) : undefined
        }
      >
        {!identity ? (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-blue-800 mb-3">
              No identity set. Please create your identity to start managing personas.
            </p>
            <Button size="sm" variant="primary" onClick={() => setIsEditingIdentity(true)}>
              Create Identity
            </Button>
          </div>
        ) : isEditingIdentity ? (
          <IdentityForm 
            onSave={handleIdentitySaved}
            onCancel={() => setIsEditingIdentity(false)}
            isFirstTime={false}
          />
        ) : (
          <div className="space-y-3">
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{identity.fullName}</p>
                  <p className="text-xs text-slate-500">{identity.email}</p>
                  {identity.phoneNumber && (
                    <p className="text-xs text-slate-500">{identity.phoneNumber}</p>
                  )}
                  {identity.location && (
                    <p className="text-xs text-slate-500">{identity.location}</p>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleToggleLock}
                  loading={isUnlocking}
                  className="gap-1"
                >
                  {identity.isLocked ? <Unlock size={12} /> : <Lock size={12} />}
                  {identity.isLocked ? 'Unlock' : 'Lock'}
                </Button>
              </div>
              
              {identity.bio && (
                <p className="text-xs text-slate-600 pt-2 border-t border-slate-100">
                  {identity.bio}
                </p>
              )}
            </div>

            {identity.isLocked ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                <Lock size={14} className="inline mr-1" />
                Identity is locked. Unlock to make changes.
              </div>
            ) : (
              <Button 
                size="sm" 
                variant="primary" 
                className="w-full gap-2"
                onClick={() => setIsEditingIdentity(true)}
              >
                <Save size={14} /> Edit Identity
              </Button>
            )}
          </div>
        )}
      </AccordionItem>

      {/* 3. Profiles */}
      <AccordionItem 
        title="Profiles (CVs)" 
        icon={FileText} 
        isOpen={openSection === 'profiles'} 
        onClick={() => toggleSection('profiles')}
        badge={<Badge variant="outline">{personas.length} Active</Badge>}
      >
        <div className="space-y-3">
          {personas.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center">
              <p className="text-sm text-slate-600">No personas yet.</p>
              <p className="text-xs text-slate-500 mt-1">Upload a CV from the Dashboard to create your first persona.</p>
            </div>
          ) : (
            personas.map((persona) => (
              <div 
                key={persona.id}
                className={`flex items-center justify-between p-3 bg-white border rounded-lg group hover:border-blue-300 transition-colors ${
                  persona.id === activePersonaId ? 'border-blue-400 bg-blue-50' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className={`p-2 rounded ${persona.id === activePersonaId ? 'bg-blue-100' : 'bg-red-50'}`}>
                    <FileText size={16} className={persona.id === activePersonaId ? 'text-blue-600' : 'text-red-500'} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-slate-700">{persona.role}</p>
                      {persona.id === activePersonaId && (
                        <CheckCircle2 size={14} className="text-blue-600" />
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Created {new Date(persona.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {persona.id !== activePersonaId && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleSetActivePersona(persona.id)}
                      className="text-xs"
                    >
                      Set Active
                    </Button>
                  )}
                  <button 
                    className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    onClick={() => handleDeletePersona(persona.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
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
             <Button 
               variant="destructive" 
               size="sm" 
               className="w-full"
               onClick={handleResetAll}
               loading={isResetting}
               disabled={isResetting}
             >
               {isResetting ? 'Clearing...' : 'Reset All Data'}
             </Button>
          </div>
        </div>
      </div>

    </div>
  );
};