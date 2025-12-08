// import React, { useState } from 'react';
// import type { CareerAnalysisResponse } from '../types';
// import JobCard from './JobCard';
// import { 
//   PieChart, Pie, Cell, ResponsiveContainer
// } from 'recharts';
// import { 
//   TrendingUp, AlertTriangle, 
//   FileText, ArrowLeft, Target, Briefcase,
//   Sparkles, Copy, Check, ThumbsUp
// } from 'lucide-react';

// interface AnalysisDashboardProps {
//   data: CareerAnalysisResponse;
//   onReset: () => void;
//   targetRole: string;
// }

// const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ data, onReset, targetRole }) => {
//   const [copied, setCopied] = useState(false);

//   const handleCopyResume = () => {
//     navigator.clipboard.writeText(data.improvedResumeText);
//     setCopied(true);
//     setTimeout(() => setCopied(false), 2000);
//   };
  
//   // Prepare data for the radial chart
//   const gaugeData = [
//     { name: 'Fit', value: data.roleFitScore },
//     { name: 'Gap', value: 100 - data.roleFitScore },
//   ];
  
//   const COLORS = data.roleFitScore > 75 ? ['#10b981', '#e2e8f0'] : 
//                  data.roleFitScore > 50 ? ['#f59e0b', '#e2e8f0'] : 
//                  ['#ef4444', '#e2e8f0'];

//   return (
//     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
//         <div>
//           <button 
//             onClick={onReset}
//             className="flex items-center text-sm text-slate-500 hover:text-blue-600 mb-2 transition-colors"
//           >
//             <ArrowLeft className="w-4 h-4 mr-1" /> Back to Input
//           </button>
//           <h1 className="text-3xl font-bold text-slate-900">Career Analysis</h1>
//           <p className="text-slate-500 mt-1">Targeting: <span className="font-semibold text-blue-600">{targetRole}</span></p>
//         </div>
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//         {/* Left Column: Summary & Stats */}
//         <div className="space-y-6">
          
//           {/* Overall Fit Score Card */}
//           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center relative overflow-hidden">
//             <h2 className="text-lg font-semibold text-slate-700 mb-2">Role Fit Score</h2>
//             <div className="h-48 w-full relative">
//               <ResponsiveContainer width="100%" height="100%">
//                 <PieChart>
//                   <Pie
//                     data={gaugeData}
//                     cx="50%"
//                     cy="50%"
//                     startAngle={180}
//                     endAngle={0}
//                     innerRadius={60}
//                     outerRadius={80}
//                     paddingAngle={0}
//                     dataKey="value"
//                     stroke="none"
//                   >
//                     {gaugeData.map((entry, index) => (
//                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                     ))}
//                   </Pie>
//                 </PieChart>
//               </ResponsiveContainer>
//               <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
//                 <span className="text-4xl font-bold text-slate-900">{data.roleFitScore}</span>
//                 <span className="text-sm text-slate-400">/ 100</span>
//               </div>
//             </div>
//             <p className="text-sm text-slate-600 italic">"{data.summary}"</p>
//           </div>

//           {/* Actionable Feedback - Accordion style list */}
//           <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
//             <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-800 flex items-center gap-2">
//               <TrendingUp className="w-5 h-5 text-emerald-500" /> Key Strengths
//             </div>
//             <ul className="p-4 space-y-2">
//               {data.strengths.map((s, i) => (
//                 <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
//                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0"></div>
//                   {s}
//                 </li>
//               ))}
//             </ul>
//           </div>

//           <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
//              <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-800 flex items-center gap-2">
//               <AlertTriangle className="w-5 h-5 text-amber-500" /> Missing Skills
//             </div>
//             <div className="p-4 flex flex-wrap gap-2">
//               {data.missingSkills.map((skill, i) => (
//                 <span key={i} className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-medium rounded-full border border-amber-100">
//                   {skill}
//                 </span>
//               ))}
//             </div>
//           </div>
          
//            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
//              <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-800 flex items-center gap-2">
//               <ThumbsUp className="w-5 h-5 text-blue-500" /> Resume Tips
//             </div>
//             <ul className="p-4 space-y-2">
//               {data.resumeImprovements.map((tip, i) => (
//                 <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
//                   <span className="text-blue-500 font-bold">•</span>
//                   {tip}
//                 </li>
//               ))}
//             </ul>
//           </div>

//         </div>

//         {/* Right Column: Resume & Jobs */}
//         <div className="lg:col-span-2 space-y-6">
          
//           {/* Improved Resume Card - Prominent */}
//           <div className="bg-white rounded-2xl shadow-sm border border-purple-200 overflow-hidden ring-1 ring-purple-100">
//             <div className="p-4 bg-gradient-to-r from-purple-50 to-indigo-50 border-b border-purple-100 font-semibold text-purple-900 flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <div className="bg-white p-1.5 rounded-lg shadow-sm">
//                   <Sparkles className="w-5 h-5 text-purple-600" />
//                 </div>
//                 <div>
//                   <h3 className="font-bold">AI Optimized Resume</h3>
//                   <p className="text-xs text-purple-600 font-normal">Tailored for {targetRole}</p>
//                 </div>
//               </div>
//               <button 
//                 onClick={handleCopyResume} 
//                 className="flex items-center gap-2 px-3 py-1.5 bg-white hover:bg-purple-50 text-purple-700 text-xs font-medium rounded-lg border border-purple-200 transition-colors shadow-sm"
//               >
//                 {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
//                 {copied ? 'Copied!' : 'Copy Text'}
//               </button>
//             </div>
//             <div className="p-5 bg-slate-50/50">
//               <div className="p-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 whitespace-pre-wrap max-h-[400px] overflow-y-auto font-mono leading-relaxed shadow-inner">
//                 {data.improvedResumeText}
//               </div>
//               <p className="text-xs text-slate-400 mt-2 text-center">
//                 Review this version and incorporate the changes into your official document.
//               </p>
//             </div>
//           </div>

//           <div className="flex justify-between items-center mt-8">
//             <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
//               <Briefcase className="w-6 h-6 text-blue-600" />
//               Recommended Opportunities
//             </h2>
//             <span className="text-xs font-semibold px-2 py-1 bg-slate-200 rounded text-slate-600">
//               {data.jobResults.length} found
//             </span>
//           </div>

//           {/* Job Suggestions Tags */}
//           <div className="flex flex-wrap gap-2 mb-4">
//             <span className="text-sm text-slate-500 py-1">Also consider:</span>
//             {data.jobSuggestions.map((role, i) => (
//               <span key={i} className="flex items-center gap-1 px-3 py-1 bg-white border border-slate-200 rounded-full text-xs text-slate-600 hover:border-blue-400 cursor-default transition-colors">
//                 <Target className="w-3 h-3 text-blue-400" />
//                 {role}
//               </span>
//             ))}
//           </div>

//           <div className="space-y-4">
//             {data.jobResults.map((job, index) => (
//               <JobCard key={index} job={job} index={index} />
//             ))}
//           </div>
          
//           {data.hasMoreJobs && (
//             <div className="text-center pt-4">
//               <button className="text-blue-600 font-medium text-sm hover:underline">
//                 View more matches matching your profile...
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };


import React, { useState } from 'react';
import type { CareerAnalysisResponse } from '../types';
import { RoleFitChart } from './RoleFitChart';
import { JobCard } from './JobCard';
import { 
  TrendingUp, AlertOctagon, 
  FileText, ArrowLeft,
  Sparkles, Copy, Check, Briefcase, ChevronRight
} from 'lucide-react';

interface AnalysisDashboardProps {
  data: CareerAnalysisResponse;
  onReset: () => void;
  targetRole: string;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ data, onReset, targetRole }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'resume' | 'jobs'>('overview');

  const handleCopyResume = () => {
    navigator.clipboard.writeText(data.improvedResumeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-50 px-4 sm:px-6 lg:px-10 pt-10 pb-16">
      <div className="max-w-7xl mx-auto animate-fade-in">
        <div className="animate-fade-in pb-12">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <button 
            onClick={onReset}
            className="flex items-center text-xs font-medium text-slate-500 hover:text-white mb-3 transition-colors group"
          >
            <ArrowLeft className="w-3 h-3 mr-1 group-hover:-translate-x-1 transition-transform" /> 
            NEW ANALYSIS
          </button>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Analysis Report</span>
            <span className="text-slate-600 font-light text-2xl">/</span>
            <span className="text-neon-blue">{targetRole}</span>
          </h1>
        </div>
        
        <div className="flex p-1 bg-white/5 border border-white/10 rounded-lg">
          {(['overview', 'resume', 'jobs'] as const).map((tab) => (
             <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                 activeTab === tab 
                   ? 'bg-white/10 text-white shadow-sm' 
                   : 'text-slate-400 hover:text-white'
               }`}
             >
               {tab.charAt(0).toUpperCase() + tab.slice(1)}
             </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        
        {/* === LEFT COLUMN (Stats & Summary) === */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          
          {/* Fit Score Card */}
          <div className="glass-card rounded-3xl p-6 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
               <TrendingUp className="text-white/20 w-12 h-12" />
             </div>
             <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Match Velocity</h3>
             <div className="flex justify-center py-4">
               <RoleFitChart score={data.roleFitScore} />
             </div>
             <p className="text-center text-slate-200 text-sm mt-2 px-4 leading-relaxed">

               {data.roleFitScore > 75 
                 ? "Exceptional match. Your profile aligns perfectly with market demands." 
                 : "Moderate alignment. Strategic adjustments recommended."}
             </p>
          </div>

          {/* Executive Summary */}
          <div className="glass-card rounded-3xl p-6 border-l-4 border-l-neon-purple">
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">AI Executive Summary</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              {data.summary}
            </p>
          </div>

          {/* Strengths & Weaknesses (Mini Grid) */}
          <div className="grid grid-cols-1 gap-4">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
                 <h4 className="text-emerald-400 font-bold text-sm">Key Assets</h4>
              </div>
              <ul className="space-y-2">
                {data.strengths.slice(0, 3).map((s, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-emerald-500/50 mt-0.5">•</span> {s}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                 <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></div>
                 <h4 className="text-amber-400 font-bold text-sm">Growth Areas</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                 {data.missingSkills.map((skill, i) => (
                   <span key={i} className="px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-200 text-[10px] font-medium uppercase tracking-wide">
                     {skill}
                   </span>
                 ))}
              </div>
            </div>
          </div>
        </div>

        {/* === RIGHT COLUMN (Content) === */}
        <div className="col-span-12 lg:col-span-8">
          
          {activeTab === 'overview' && (
             <div className="space-y-6 animate-fade-in">
               <div className="glass-card rounded-3xl p-8 relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-4 opacity-80 group-hover:opacity-100 transition-opacity"/>

                 
                 <div className="flex items-center justify-between mb-6 relative z-10">
                   <h3 className="text-lg font-bold text-white flex items-center gap-2">
                     <Sparkles className="w-5 h-5 text-neon-blue" />
                     Strategic Improvements
                   </h3>
                   <span className="text-xs bg-neon-blue/10 text-neon-blue px-2 py-1 rounded border border-neon-blue/20">High Priority</span>
                 </div>
                 
                 <div className="space-y-3 relative z-10">
                   {data.resumeImprovements.map((imp, idx) => (
                     <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors group">
                       <div className="w-6 h-6 rounded-full bg-space-900 border border-white/10 flex items-center justify-center flex-shrink-0 group-hover:border-neon-blue/50 transition-colors">
                         <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-neon-blue" />
                       </div>
                       <p className="text-sm text-slate-300 leading-relaxed pt-0.5">{imp}</p>
                     </div>
                   ))}
                 </div>
               </div>

               <div className="flex items-center justify-between">
                 <h3 className="text-lg font-bold text-white flex items-center gap-2">
                   <Briefcase className="w-5 h-5 text-neon-purple" />
                   Top Opportunities
                 </h3>
                 <button onClick={() => setActiveTab('jobs')} className="text-xs text-neon-purple hover:text-white transition-colors">View All Match Analysis</button>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {data.jobResults.slice(0, 4).map((job, idx) => (
                   <JobCard key={idx} job={job} index={idx} compact={true} />
                 ))}
               </div>
             </div>
          )}

          {activeTab === 'resume' && (
            <div className="h-full flex flex-col animate-fade-in">
              <div className="glass-card rounded-3xl overflow-hidden border-neon-blue/20 flex flex-col h-[calc(100vh-200px)] min-h-[500px]">
                <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
                    </div>
                    <span className="ml-3 text-xs font-mono text-slate-400">optimized_resume_v2.md</span>
                  </div>
                  <button 
                    onClick={handleCopyResume}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neon-blue/10 hover:bg-neon-blue/20 text-neon-blue text-xs font-medium border border-neon-blue/20 transition-all"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied' : 'Copy Source'}
                  </button>
                </div>
                <div className="flex-1 p-8 overflow-y-auto font-mono text-sm leading-relaxed text-slate-300 selection:bg-neon-purple/30">
                  <pre className="whitespace-pre-wrap font-mono">{data.improvedResumeText}</pre>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'jobs' && (
             <div className="space-y-4 animate-fade-in">
               {data.jobResults.map((job, idx) => (
                 <JobCard key={idx} job={job} index={idx} />
               ))}
               <div className="pt-8 pb-4 text-center">
                  <p className="text-slate-500 text-sm">AI Market Scan Complete.</p>
               </div>
             </div>
          )}

        </div>
      </div>
    </div>
      </div>
    </div>
  );
};
export default AnalysisDashboard;


