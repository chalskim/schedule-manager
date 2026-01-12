import React from 'react';

interface StatsCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ icon, value, label, color = 'bg-blue-500/20' }) => {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 cursor-pointer hover:border-blue-500 hover:-translate-y-1 transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-slate-100 mb-1">{value}</div>
      <div className="text-sm text-slate-400">{label}</div>
    </div>
  );
};
