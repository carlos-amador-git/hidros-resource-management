import React from 'react';
import { Project, ProjectStatus } from '../types';
import { X, Calendar, Activity, AlertTriangle, CheckCircle, Clock, ChevronRight } from 'lucide-react';

interface NotificationsPanelProps {
  projects: Project[];
  onClose: () => void;
  onSelectProject: (project: Project) => void;
}

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ projects, onClose, onSelectProject }) => {
  
  const getStatusIcon = (status: ProjectStatus) => {
    switch (status) {
      case ProjectStatus.CRITICAL:
        return <AlertTriangle size={18} className="text-red-400" />;
      case ProjectStatus.COMPLETED:
        return <CheckCircle size={18} className="text-emerald-400" />;
      case ProjectStatus.PLANNING:
        return <Clock size={18} className="text-yellow-400" />;
      default:
        return <Activity size={18} className="text-cyan-400" />;
    }
  };

  const getStatusColor = (status: ProjectStatus) => {
    switch (status) {
      case ProjectStatus.CRITICAL:
        return 'border-red-500/50 bg-red-900/20 hover:bg-red-900/30';
      case ProjectStatus.COMPLETED:
        return 'border-emerald-500/50 bg-emerald-900/20 hover:bg-emerald-900/30';
      case ProjectStatus.PLANNING:
        return 'border-yellow-500/50 bg-yellow-900/20 hover:bg-yellow-900/30';
      default:
        return 'border-cyan-500/50 bg-cyan-900/20 hover:bg-cyan-900/30';
    }
  };

  return (
    <div className="h-full glass-panel rounded-xl border-l border-slate-700 flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
        <h2 className="text-lg font-bold brand-font text-cyan-400 flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
            </span>
            NOTIFICACIONES
        </h2>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-3">
        {projects.map((project) => (
          <div 
            key={project.id}
            onClick={() => onSelectProject(project)}
            className={`p-3 rounded-lg border transition-all cursor-pointer group ${getStatusColor(project.status)}`}
          >
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2 font-bold text-slate-200 text-sm">
                    {getStatusIcon(project.status)}
                    {project.status}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-900/50 px-2 py-1 rounded">
                    <Calendar size={10} />
                    {project.lastUpdated}
                </div>
            </div>
            
            <h4 className="text-sm font-semibold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                {project.name}
            </h4>
            
            <p className="text-xs text-slate-400 mb-3 line-clamp-2">
                {project.description}
            </p>

            {project.alerts && project.alerts.length > 0 && (
                <div className="mt-2 bg-slate-950/50 rounded p-2 border border-slate-700/50">
                    <p className="text-[10px] text-red-300 flex items-start gap-1">
                        <AlertTriangle size={10} className="mt-0.5 shrink-0" />
                        {project.alerts[0]}
                    </p>
                </div>
            )}
            
            <div className="mt-2 flex justify-end">
                <span className="text-[10px] text-cyan-500 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    Ver en mapa <ChevronRight size={12} />
                </span>
            </div>
          </div>
        ))}
        
        <div className="text-center text-xs text-slate-500 mt-6 pt-4 border-t border-slate-800">
            Sistema de Monitoreo Activo - Actualizado en tiempo real
        </div>
      </div>
    </div>
  );
};

export default NotificationsPanel;