import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Settings as SettingsIcon, Zap } from 'lucide-react';
import { useStorage } from "@plasmohq/storage/hook";
import { Dashboard } from './components/Dashboard';
import { Settings } from './components/Settings';
import { Tab, Persona } from './types';
import { StorageService } from './services/storage';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  
  // App-level state for personas synced with storage
  const [personas, setPersonas] = useStorage<Persona[]>("personas", []);
  const [activePersonaId, setActivePersonaId] = useStorage<string>("activePersonaId", "");

  // Refresh data when switching tabs to ensure Settings changes are reflected
  useEffect(() => {
    const refreshData = async () => {
      const [personasData, activeId] = await Promise.all([
        StorageService.getPersonas(),
        StorageService.getActivePersonaId()
      ]);
      setPersonas(personasData);
      setActivePersonaId(activeId || "");
    };
    
    refreshData();
  }, [activeTab]);

  const handlePersonaChange = async (id: string) => {
    try {
      await StorageService.setActivePersona(id);
      setActivePersonaId(id);
    } catch (error) {
      console.error('Failed to change persona:', error);
    }
  };

  const handleAddPersona = async (persona: Persona) => {
    setPersonas(prev => [...(prev || []), persona]);
    // If this is the first persona, set it as active
    if (!activePersonaId || (personas && personas.length === 0)) {
      await handlePersonaChange(persona.id);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-white text-slate-800 overflow-hidden font-sans antialiased">
      
      {/* Top Navigation Bar (Sticky) */}
      <header className="flex-none h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-30 shadow-sm relative">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-1 rounded-md">
            <Zap size={18} fill="currentColor" className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-800">Asaply</span>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab(Tab.DASHBOARD)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
              activeTab === Tab.DASHBOARD 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <LayoutDashboard size={14} />
            Home
          </button>
          <button
            onClick={() => setActiveTab(Tab.SETTINGS)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
              activeTab === Tab.SETTINGS 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <SettingsIcon size={14} />
            Config
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 overflow-y-auto relative">
        {activeTab === Tab.DASHBOARD ? (
          <Dashboard 
            personas={personas || []} 
            activePersonaId={activePersonaId || ""}
            onPersonaChange={handlePersonaChange}
            onAddPersona={handleAddPersona}
            onOpenSettings={() => setActiveTab(Tab.SETTINGS)}
          />
        ) : (
          <Settings onBack={() => setActiveTab(Tab.DASHBOARD)} />
        )}
      </main>

    </div>
  );
};

export default App;