// import React from 'react';
// import type { JobResult } from '../types';
// import { MapPin, Building2, Briefcase, CheckCircle } from 'lucide-react';

// interface JobCardProps {
//   job: JobResult;
//   index: number;
// }

// const JobCard: React.FC<JobCardProps> = ({ job, index }) => {
//   // Color coding for match score
//   const getScoreColor = (score: number) => {
//     if (score >= 80) return "text-emerald-600 bg-emerald-50 border-emerald-200";
//     if (score >= 60) return "text-amber-600 bg-amber-50 border-amber-200";
//     return "text-red-600 bg-red-50 border-red-200";
//   };

//   const getScoreBarColor = (score: number) => {
//     if (score >= 80) return "bg-emerald-500";
//     if (score >= 60) return "bg-amber-500";
//     return "bg-red-500";
//   };

//   return (
//     <div 
//       className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col md:flex-row gap-4"
//     >
//       {/* Score Badge (Mobile: Top, Desktop: Left) */}
//       <div className="flex-shrink-0 flex md:flex-col items-center justify-between md:justify-center gap-2 md:w-24">
//         <div className={`flex flex-col items-center justify-center w-16 h-16 rounded-full border-4 ${getScoreColor(job.matchScore).replace('bg-', 'border-').split(' ')[2]} bg-white`}>
//           <span className={`text-lg font-bold ${getScoreColor(job.matchScore).split(' ')[0]}`}>
//             {job.matchScore}%
//           </span>
//           <span className="text-[10px] text-slate-400 uppercase font-semibold">Match</span>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="flex-grow space-y-3">
//         <div className="flex justify-between items-start">
//           <div>
//             <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
//             <div className="flex items-center gap-2 text-slate-600 text-sm mt-1">
//               <Building2 className="w-4 h-4" />
//               <span>{job.company}</span>
//               <span className="text-slate-300 mx-1">|</span>
//               <MapPin className="w-4 h-4" />
//               <span>{job.location}</span>
//             </div>
//           </div>
//           <button className="hidden md:block px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
//             Apply
//           </button>
//         </div>

//         <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
//           <div className="flex items-start gap-2">
//             <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
//             <p className="text-sm text-slate-700 leading-relaxed">
//               <span className="font-semibold text-slate-900">Why it fits: </span>
//               {job.matchReason}
//             </p>
//           </div>
//         </div>

//         {/* Mobile Apply Button */}
//         <button className="md:hidden w-full py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
//           Apply Now
//         </button>
//       </div>
//     </div>
//   );
// };


import React from 'react';
import type { JobResult } from '../types';
import { MapPin, Building2, ExternalLink, ShieldCheck } from 'lucide-react';

interface JobCardProps {
  job: JobResult;
  index: number;
  compact?: boolean;
}

export const JobCard: React.FC<JobCardProps> = ({ job, index, compact = false }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
    if (score >= 60) return "text-amber-400 border-amber-500/30 bg-amber-500/10";
    return "text-red-400 border-red-500/30 bg-red-500/10";
  };

  const handleOpenJob = () => {
    // ONLY open if we have a direct URL - no Google search fallback
    if (job.url && job.url.trim() !== "" && job.url.startsWith("http")) {
      window.open(job.url, "_blank", "noopener,noreferrer");
    } else {
      console.warn("No valid URL for job:", job.title);
      // Don't open anything if no URL - this shouldn't happen as backend filters these out
    }
  };

  const hasDirectLink = Boolean(job.url && job.url.trim() !== "" && job.url.startsWith("http"));

  return (
    <div 
      className="glass-card rounded-2xl p-5 hover:bg-white/5 transition-all duration-300 group border border-white/5 hover:border-white/10 relative overflow-hidden"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Hover Gradient Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

      <div className="flex flex-col md:flex-row gap-4 relative z-10">
        {/* Match Score Indicator */}
        <div className="flex-shrink-0">
          <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center border ${getScoreColor(job.matchScore)} backdrop-blur-sm`}>
             <span className="text-lg font-bold">{job.matchScore}%</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow min-w-0">
          <div className="flex justify-between items-start mb-1">
            <h3 className="text-lg font-bold text-white truncate pr-4 group-hover:text-neon-blue transition-colors">
              {job.title}
            </h3>
            {!compact && hasDirectLink && (
               <button
                 onClick={handleOpenJob}
                 className="text-slate-500 hover:text-white transition-colors cursor-pointer"
                 aria-label="Open job posting"
                 title="Open job posting"
               >
                 <ExternalLink size={16} />
               </button>
            )}
          </div>
          
          <div className="flex items-center gap-3 text-sm text-slate-400 mb-3">
            <div className="flex items-center gap-1.5">
              <Building2 size={14} className="text-slate-500" />
              <span>{job.company}</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-slate-600"></span>
            <div className="flex items-center gap-1.5">
              <MapPin size={14} className="text-slate-500" />
              <span>{job.location}</span>
            </div>
          </div>

          {!compact && (
            <div className="mt-4 p-3 rounded-xl bg-space-950/50 border border-white/5 flex items-start gap-3">
              <ShieldCheck size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-slate-300 leading-relaxed">
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px] mr-2">Match Analysis</span>
                {job.matchReason}
              </p>
            </div>
          )}
        </div>
      </div>
      
      {compact && (
        <div className="mt-3 pt-3 border-t border-white/5">
           <p className="text-xs text-slate-400 line-clamp-2">{job.matchReason}</p>
        </div>
      )}
    </div>
  );
};
export default JobCard;
