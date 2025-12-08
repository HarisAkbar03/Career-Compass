import React, { useState, useRef } from 'react';
import { Upload, FileText, ArrowRight, Command, Sparkles } from 'lucide-react';
import { AppStatus } from '../types';

interface InputFormProps {
  onSubmit: (resumeText: string, targetRole: string) => void;
  status: AppStatus;
  error: string | null;
}

export const InputForm: React.FC<InputFormProps> = ({ onSubmit, status, error }) => {
  const [role, setRole] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = async (file: File) => {
    if (file.type === 'text/plain' || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
      const text = await file.text();
      setResumeText(text);
    } else {
      alert("Please upload .txt or .md files for this demo.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role.trim() && resumeText.trim()) {
      onSubmit(resumeText, role);
    }
  };

  const isAnalyzing = status === AppStatus.ANALYZING;

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in mt-10">
      <div className="text-center mb-12">
        <h1 className="text-5xl md:text-6xl font-display font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 tracking-tight mb-4 drop-shadow-sm">
          Career <span className="text-gradient-cyan">Architect</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto font-light leading-relaxed">
          Upload your resume and define your target. Our AI simulates recruiter screening to optimize your profile.
        </p>
      </div>

      <div className="glass-card rounded-3xl p-1 md:p-2 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/10 via-neon-purple/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
        
        <div className="bg-space-950/80 backdrop-blur-xl rounded-2xl p-6 md:p-10 border border-white/5 relative z-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Target Role Field */}
            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <Command size={12} className="text-neon-cyan" />
                Target Designation
              </label>
              <div className="relative group/input">
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Senior Product Designer"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-lg text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-neon-blue/50 focus:border-neon-blue/50 transition-all shadow-inner"
                  disabled={isAnalyzing}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-focus-within/input:opacity-100 transition-opacity text-neon-blue">
                  <Sparkles size={18} />
                </div>
              </div>
            </div>

            {/* Resume Input Area */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                   <FileText size={12} className="text-neon-purple" />
                   Resume Data
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-medium text-neon-blue hover:text-white transition-colors flex items-center gap-1.5 px-3 py-1 rounded-full bg-neon-blue/10 hover:bg-neon-blue/20 border border-neon-blue/20"
                >
                  <Upload size={12} />
                  <span>Import File</span>
                </button>
              </div>
              
              <div 
                className={`relative transition-all duration-300 ${isDragOver ? 'scale-[1.01]' : 'scale-100'}`}
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  const file = e.dataTransfer.files[0];
                  if(file) processFile(file);
                }}
              >
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume content or drag & drop a text file..."
                  className={`w-full h-64 bg-white/5 border rounded-xl px-5 py-5 text-sm font-mono leading-relaxed text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-neon-purple/50 transition-all resize-none
                    ${isDragOver ? 'border-neon-purple bg-neon-purple/5' : 'border-white/10'}`}
                  disabled={isAnalyzing}
                />
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".txt,.md"
                />
                {resumeText.length === 0 && !isDragOver && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <span className="text-slate-600 text-sm">Waiting for input...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={!role.trim() || !resumeText.trim() || isAnalyzing}
                className={`w-full py-5 rounded-xl font-bold text-lg tracking-wide shadow-lg flex items-center justify-center space-x-3 transition-all transform duration-300
                  ${!role.trim() || !resumeText.trim() 
                    ? 'bg-white/5 text-slate-500 border border-white/5 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-neon-blue to-neon-purple hover:shadow-[0_0_30px_-5px_rgba(139,92,246,0.6)] hover:scale-[1.01] text-white border border-white/20'}`
                }
              >
                <span>Initiate Analysis</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {error && (
        <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 text-sm text-center animate-fade-in">
          {error}
        </div>
      )}
    </div>
  );
};
