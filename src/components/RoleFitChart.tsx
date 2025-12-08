import React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface RoleFitChartProps {
  score: number;
}

export const RoleFitChart: React.FC<RoleFitChartProps> = ({ score }) => {
  const data = [{ name: 'Score', value: score }];
  
  const getColor = (val: number) => {
    if (val >= 80) return '#10b981'; // neon emerald
    if (val >= 60) return '#f59e0b'; // neon amber
    return '#ef4444'; // neon red
  };

  const color = getColor(score);

  return (
    <div className="relative h-48 w-48 flex items-center justify-center">
      {/* Background glow ring */}
      <div className="absolute inset-0 rounded-full border border-white/5"></div>
      
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart 
          cx="50%" 
          cy="50%" 
          innerRadius="80%" 
          outerRadius="100%" 
          barSize={10} 
          data={data} 
          startAngle={180} 
          endAngle={-180}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
          <RadialBar
            background={{ fill: 'rgba(255,255,255,0.05)' }}
            dataKey="value"
            cornerRadius={50}
            fill={color}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-display font-bold text-white tracking-tighter drop-shadow-lg">
          {score}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mt-1">
          Fit Index
        </span>
      </div>
    </div>
  );
};
export default RoleFitChart;