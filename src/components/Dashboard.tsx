import React, { useState, useEffect } from 'react';
import { Briefcase, AlertTriangle, FileText, CheckCircle2, GripVertical, Sparkles } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { CircularProgress } from './ui/CircularProgress';
import { DropZone } from './DropZone';
import { FirstTimeSetup } from './FirstTimeSetup';
import { StorageService } from '../services/storage';
import { JobData, Persona } from '../types';

interface DashboardProps {
  personas: Persona[];
  activePersonaId: string;
  onPersonaChange: (id: string) => void;
  onAddPersona: (persona: Persona) => void;
  onOpenSettings?: () => void;
}

// Mock Data
const JOB_DATA: JobData = {
  matchScore: 85,
  roleTitle: "Senior Frontend Engineer",
  company: "TechFlow Inc.",
  skills: [
    { name: "React", missing: false },
    { name: "TypeScript", missing: false },
    { name: "Tailwind CSS", missing: false },
    { name: "Docker", missing: true },
    { name: "Kubernetes", missing: true },
    { name: "AWS", missing: true },
  ],
  summary: [
    "Requires 5+ years of React & TypeScript experience.",
    "Strong emphasis on CI/CD pipelines and containerization.",
    "Remote-first culture with asynchronous communication.",
  ]
};

export const Dashboard: React.FC<DashboardProps> = ({ 
  personas, 
  activePersonaId, 
  onPersonaChange,
  onAddPersona,
  onOpenSettings
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showFirstTimeSetup, setShowFirstTimeSetup] = useState(false);
  const [hasIdentity, setHasIdentity] = useState(true);
  const activePersona = personas.find(p => p.id === activePersonaId);

  useEffect(() => {
    checkIdentity();
  }, []);

  const checkIdentity = async () => {
    const identity = await StorageService.getIdentity();
    setHasIdentity(!!identity);
    if (!identity) {
      setShowFirstTimeSetup(true);
    }
  };

  const handleFirstTimeComplete = async () => {
    setShowFirstTimeSetup(false);
    setHasIdentity(true);
    await checkIdentity();
  };

  const handleIdentityNeeded = () => {
    setShowFirstTimeSetup(true);
    setShowUpload(false);
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => setIsGenerating(false), 2000);
  };

  // If first time user, show the setup wizard
  if (showFirstTimeSetup && !hasIdentity) {
    return <FirstTimeSetup onComplete={handleFirstTimeComplete} onAddPersona={onAddPersona} />;
  }

  return (
    <div className="flex flex-col h-full min-h-0 bg-slate-50">
      {/* 1. Status Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm z-10">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Active Persona</span>
        
        <div className="relative group">
          <button className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
            {activePersona?.role || "Select Persona"}
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {/* Dropdown Mock */}
          <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible hover:opacity-100 hover:visible z-50 transition-all duration-200">
            {personas.map(p => (
              <div 
                key={p.id}
                onClick={() => onPersonaChange(p.id)}
                className={`px-4 py-2 text-sm cursor-pointer hover:bg-slate-50 flex items-center gap-2 ${p.id === activePersonaId ? 'text-blue-600 bg-blue-50' : 'text-slate-600'}`}
              >
                {p.role}
                {p.id === activePersonaId && <CheckCircle2 className="w-3 h-3 ml-auto" />}
              </div>
            ))}
            <div 
              onClick={() => setShowUpload(true)}
              className="px-4 py-2 text-sm cursor-pointer hover:bg-slate-50 flex items-center gap-2 text-blue-600 border-t border-slate-100"
            >
              <span className="font-bold">+</span> Add New Persona
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Content Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* Upload Area */}
        {showUpload && hasIdentity && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-4 relative">
            <button 
              onClick={() => setShowUpload(false)}
              className="absolute top-2 right-2 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
            <h3 className="text-sm font-bold text-slate-700 mb-3">Upload CV to Create Persona</h3>
            <DropZone 
              onAddPersona={onAddPersona} 
              onUploadComplete={() => setShowUpload(false)}
              onIdentityNeeded={handleIdentityNeeded}
            />
          </div>
        )}
        
        {/* Job Analysis Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800 leading-tight">{JOB_DATA.roleTitle}</h2>
              <p className="text-sm text-slate-500">{JOB_DATA.company}</p>
            </div>
            <CircularProgress score={JOB_DATA.matchScore} size={64} />
          </div>

          <div className="space-y-4">
            {/* Missing Skills */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-semibold text-slate-500 uppercase">Missing Skills</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {JOB_DATA.skills.filter(s => s.missing).map(skill => (
                  <Badge key={skill.name} variant="warning">{skill.name}</Badge>
                ))}
                {JOB_DATA.skills.filter(s => s.missing).length === 0 && (
                  <span className="text-xs text-slate-400 italic">No missing skills found.</span>
                )}
              </div>
            </div>

            {/* Matched Skills */}
             <div>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <h3 className="text-xs font-semibold text-slate-500 uppercase">Matched Highlights</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {JOB_DATA.skills.filter(s => !s.missing).slice(0, 3).map(skill => (
                  <Badge key={skill.name} variant="success">{skill.name}</Badge>
                ))}
                <Badge variant="outline">+2 more</Badge>
              </div>
            </div>

            {/* Summary */}
            <div className="pt-4 border-t border-slate-100">
               <div className="flex items-center gap-2 mb-2">
                <Briefcase className="w-4 h-4 text-blue-500" />
                <h3 className="text-xs font-semibold text-slate-500 uppercase">Job Summary</h3>
              </div>
              <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                {JOB_DATA.summary.map((line, idx) => (
                  <li key={idx} className="leading-snug">{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Tip Card */}
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 flex gap-3">
          <Sparkles className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700 leading-relaxed">
            <strong>Pro Tip:</strong> Mentioning "Containerization" instead of just Docker might increase your match score by 5%.
          </p>
        </div>

        <div className="h-20"></div> {/* Spacer for sticky footer */}
      </div>

      {/* 3. Action Area (Sticky Footer) */}
      <div className="sticky bottom-0 bg-white/95 backdrop-blur border-t border-slate-200 p-4 space-y-3 z-20">
        <Button 
          variant="primary" 
          className="w-full shadow-blue-200 shadow-lg" 
          onClick={handleGenerate}
          loading={isGenerating}
        >
          {isGenerating ? 'Analyzing...' : 'Generate Cover Letter'}
        </Button>

        <div 
          className="group flex items-center p-2 bg-slate-50 border border-slate-200 rounded-lg cursor-grab active:cursor-grabbing hover:border-blue-300 hover:shadow-sm transition-all"
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData("text/plain", "Simulating file drag");
            e.dataTransfer.effectAllowed = "copy";
          }}
        >
          <GripVertical className="w-4 h-4 text-slate-400 mr-2 group-hover:text-blue-400" />
          <div className="bg-red-100 p-1.5 rounded mr-3">
            <FileText className="w-5 h-5 text-red-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-700 truncate">
              {activePersona ? `${activePersona.role.replace(/ /g, '_')}_CV.pdf` : 'No_Persona_Selected.pdf'}
            </p>
            <p className="text-[10px] text-slate-400">
              PDF • {activePersona ? 'Ready to drag' : 'Select a persona first'}
            </p>
          </div>
        </div>
        <div className="flex gap-2 mt-3">
          <Button variant="secondary" size="sm" className="w-full" onClick={() => onOpenSettings && onOpenSettings()}>
            Configure
          </Button>
        </div>
      </div>
    </div>
  );
};