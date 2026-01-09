
import React from 'react';
import { SystemStats } from '../types';
import { Activity, BarChart3, AlertTriangle, Database } from 'lucide-react';

interface StatsBarProps {
  stats: SystemStats;
}

const StatsBar: React.FC<StatsBarProps> = ({ stats }) => {
  return (
    // Changed grid-cols-2 to flex on mobile for horizontal scrolling, preventing vertical clutter
    <div className="flex overflow-x-auto snap-x md:grid md:grid-cols-4 gap-4 mb-4 md:mb-6 pb-2 md:pb-0 custom-scrollbar">
      
      <div className="glass-panel min-w-[200px] md:min-w-0 p-4 rounded-xl border border-cyan-900/30 flex items-center justify-between group hover:border-cyan-500/50 transition-colors snap-center">
        <div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Proyectos Activos</p>
          <p className="text-2xl font-mono text-cyan-400 mt-1">{stats.activeProjects}</p>
        </div>
        <div className="bg-cyan-900/30 p-2 rounded-lg group-hover:bg-cyan-900/50 transition-colors">
            <Activity className="text-cyan-400" size={20} />
        </div>
      </div>

      <div className="glass-panel min-w-[200px] md:min-w-0 p-4 rounded-xl border border-blue-900/30 flex items-center justify-between group hover:border-blue-500/50 transition-colors snap-center">
        <div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Inversión (MDP)</p>
          <p className="text-2xl font-mono text-blue-400 mt-1">${stats.totalInvestment.toLocaleString()}</p>
        </div>
        <div className="bg-blue-900/30 p-2 rounded-lg group-hover:bg-blue-900/50 transition-colors">
            <Database className="text-blue-400" size={20} />
        </div>
      </div>

      <div className="glass-panel min-w-[200px] md:min-w-0 p-4 rounded-xl border border-red-900/30 flex items-center justify-between group hover:border-red-500/50 transition-colors snap-center">
        <div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Alertas Críticas</p>
          <p className="text-2xl font-mono text-red-400 mt-1">{stats.criticalAlerts}</p>
        </div>
        <div className="bg-red-900/30 p-2 rounded-lg group-hover:bg-red-900/50 transition-colors animate-pulse-slow">
            <AlertTriangle className="text-red-400" size={20} />
        </div>
      </div>

      <div className="glass-panel min-w-[200px] md:min-w-0 p-4 rounded-xl border border-emerald-900/30 flex items-center justify-between group hover:border-emerald-500/50 transition-colors snap-center">
        <div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Eficiencia Operativa</p>
          <p className="text-2xl font-mono text-emerald-400 mt-1">{stats.efficiencyScore}%</p>
        </div>
        <div className="bg-emerald-900/30 p-2 rounded-lg group-hover:bg-emerald-900/50 transition-colors">
            <BarChart3 className="text-emerald-400" size={20} />
        </div>
      </div>
    </div>
  );
};

export default StatsBar;
