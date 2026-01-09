
import React, { useState, useEffect } from 'react';
import { Project, ProjectStatus, SystemStats } from '../types';
import { generateProjectReport, askHidrosAssistant } from '../services/geminiService';
import { Bot, FileText, X, Activity, DollarSign, AlertOctagon, Send, Loader2, CalendarClock, Camera, MessageSquare, Briefcase, Download } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface InfoPanelProps {
  selectedProject: Project | null;
  onClose: () => void;
  allProjects: Project[];
  stats: SystemStats;
}

type TabType = 'details' | 'ai';
type DetailSubTab = 'budget' | 'evidence' | 'comments';

const InfoPanel: React.FC<InfoPanelProps> = ({ selectedProject, onClose, allProjects, stats }) => {
  const [activeTab, setActiveTab] = useState<TabType>('details');
  const [detailSubTab, setDetailSubTab] = useState<DetailSubTab>('budget');
  const [aiResponse, setAiResponse] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [userQuery, setUserQuery] = useState('');

  // Reset state when project changes
  useEffect(() => {
    if (selectedProject) {
      setActiveTab('details');
      setDetailSubTab('budget');
      setAiResponse('');
    }
  }, [selectedProject]);

  const handleGenerateReport = async () => {
    if (!selectedProject) return;
    setIsLoading(true);
    const report = await generateProjectReport(selectedProject);
    setAiResponse(report);
    setIsLoading(false);
  };

  const handleAiQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim()) return;
    
    setIsLoading(true);
    const answer = await askHidrosAssistant(userQuery, allProjects, stats);
    setAiResponse(answer);
    setIsLoading(false);
    setUserQuery('');
  };

  const handleDownloadReport = () => {
    if (!aiResponse) return;
    
    const element = document.createElement("a");
    const file = new Blob([aiResponse], {type: 'text/markdown'});
    const projectName = selectedProject ? selectedProject.name.replace(/\s+/g, '_') : 'Reporte_General';
    const date = new Date().toISOString().split('T')[0];
    
    element.href = URL.createObjectURL(file);
    element.download = `HIDROS_Reporte_${projectName}_${date}.md`;
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    document.body.removeChild(element);
  };

  if (!selectedProject && activeTab === 'details') {
     return (
        <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center glass-panel rounded-xl">
            <Activity size={48} className="mb-4 text-slate-600" />
            <p>Selecciona un proyecto en el mapa para ver detalles técnicos o inicia una consulta con HIDROS AI.</p>
            <button 
                onClick={() => setActiveTab('ai')}
                className="mt-6 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg flex items-center gap-2 transition-colors"
            >
                <Bot size={18} /> Consultar Asistente General
            </button>
        </div>
     );
  }

  // --- Financial Chart Render Logic ---
  const renderFinancialChart = () => {
    if (!selectedProject?.financials) return null;
    
    const data = selectedProject.financials;
    const maxVal = Math.max(...data.map(d => Math.max(d.programmed, d.executed))) * 1.1; // 10% padding
    
    return (
        <div className="mt-8 bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
             <h4 className="text-blue-400 font-bold mb-6 text-sm">Control Financiero (Programado vs. Ejecutado)</h4>
             
             {/* Legend */}
             <div className="flex justify-center gap-6 mb-6">
                 <div className="flex items-center gap-2 text-xs text-slate-300">
                     <span className="w-4 h-3 bg-blue-500 rounded-sm"></span> Programado (Millones)
                 </div>
                 <div className="flex items-center gap-2 text-xs text-slate-300">
                     <span className="w-4 h-3 bg-emerald-500 rounded-sm"></span> Ejecutado (Millones)
                 </div>
             </div>

             {/* Chart */}
             <div className="h-48 relative flex items-end justify-between gap-2 md:gap-4 px-2">
                 {/* Grid Lines */}
                 <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 z-0">
                     <div className="w-full h-px bg-slate-400"></div>
                     <div className="w-full h-px bg-slate-400"></div>
                     <div className="w-full h-px bg-slate-400"></div>
                     <div className="w-full h-px bg-slate-400"></div>
                     <div className="w-full h-px bg-slate-400"></div>
                 </div>

                 {/* Y Axis Labels */}
                 <div className="absolute -left-8 inset-y-0 flex flex-col justify-between text-[10px] text-slate-500 py-0 text-right h-full">
                     <span>{Math.round(maxVal)}</span>
                     <span>{Math.round(maxVal * 0.75)}</span>
                     <span>{Math.round(maxVal * 0.5)}</span>
                     <span>{Math.round(maxVal * 0.25)}</span>
                     <span>0</span>
                 </div>

                 {data.map((item, idx) => (
                     <div key={idx} className="flex-1 flex gap-1 justify-center h-full items-end z-10 relative group">
                         {/* Programmed Bar */}
                         <div 
                             className="w-full max-w-[20px] bg-blue-500 hover:bg-blue-400 transition-all rounded-t-sm"
                             style={{ height: `${(item.programmed / maxVal) * 100}%` }}
                         ></div>
                         {/* Executed Bar */}
                         <div 
                             className="w-full max-w-[20px] bg-emerald-500 hover:bg-emerald-400 transition-all rounded-t-sm"
                             style={{ height: `${(item.executed / maxVal) * 100}%` }}
                         ></div>
                         
                         {/* X Label */}
                         <div className="absolute -bottom-6 text-[10px] text-slate-400">{item.month}</div>

                         {/* Tooltip */}
                         <div className="absolute bottom-full mb-2 bg-slate-800 text-white text-[10px] p-2 rounded border border-slate-600 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                             <div className="font-bold mb-1">{item.month}</div>
                             <div className="text-blue-300">Prog: ${item.programmed}M</div>
                             <div className="text-emerald-300">Ejec: ${item.executed}M</div>
                         </div>
                     </div>
                 ))}
             </div>
             
             <div className="mt-8 pt-4 border-t border-slate-700 text-[10px] text-slate-500">
                Nota: El avance físico se correlaciona con la ejecución presupuestal para medir el cumplimiento temporal.
             </div>
        </div>
    );
  };

  return (
    <div className="h-full glass-panel rounded-xl border-l border-slate-700 flex flex-col overflow-hidden">
      {/* Styles for Markdown */}
      <style>{`
        .markdown-content h1, .markdown-content h2, .markdown-content h3 {
            color: #22d3ee; /* cyan-400 */
            font-family: 'Rajdhani', sans-serif;
            font-weight: 700;
            margin-top: 1rem;
            margin-bottom: 0.5rem;
        }
        .markdown-content h3 { font-size: 1.1em; text-transform: uppercase; letter-spacing: 0.05em; }
        .markdown-content p { margin-bottom: 0.75rem; color: #e2e8f0; }
        .markdown-content strong { color: #fff; font-weight: 700; }
        .markdown-content ul { list-style-type: disc; padding-left: 1.25rem; margin-bottom: 1rem; color: #cbd5e1; }
        .markdown-content li { margin-bottom: 0.25rem; }
        .markdown-content li::marker { color: #22d3ee; }
        .markdown-content blockquote { border-left: 2px solid #22d3ee; padding-left: 1rem; font-style: italic; color: #94a3b8; }
      `}</style>

      {/* Header */}
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
        <h2 className="text-lg font-bold brand-font text-cyan-400 flex items-center gap-2 truncate pr-4">
            {activeTab === 'details' && selectedProject ? selectedProject.name : 'ASISTENTE HIDROS'}
        </h2>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors shrink-0">
            <X size={20} />
        </button>
      </div>

      {/* Main Tabs */}
      <div className="flex border-b border-slate-700">
        <button 
            onClick={() => setActiveTab('details')}
            disabled={!selectedProject}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'details' ? 'bg-cyan-900/20 text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200 disabled:opacity-30'}`}
        >
            Ficha Técnica
        </button>
        <button 
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'ai' ? 'bg-cyan-900/20 text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
            Análisis IA
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-900/40">
        {activeTab === 'details' && selectedProject ? (
          <div className="flex flex-col min-h-full">
             
             {/* Sub Header Info */}
             <div className="px-6 py-4 border-b border-slate-800">
                <span className="text-xs text-slate-500 block mb-1">{selectedProject.location.region} - {selectedProject.type.split('/')[0]}</span>
                <p className="text-sm text-slate-300 leading-relaxed">
                    {selectedProject.description}
                </p>
             </div>

             {/* Detail Sub Tabs */}
             <div className="flex px-6 border-b border-slate-800 gap-2 mt-2 overflow-x-auto">
                 <button 
                    onClick={() => setDetailSubTab('budget')}
                    className={`px-4 pb-3 pt-2 rounded-t-md text-xs font-bold uppercase tracking-wide transition-all whitespace-nowrap ${
                        detailSubTab === 'budget' 
                        ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-800/60' 
                        : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/40'
                    }`}
                 >
                    Avance y Presupuesto
                 </button>
                 <button 
                    onClick={() => setDetailSubTab('evidence')}
                    className={`px-4 pb-3 pt-2 rounded-t-md text-xs font-bold uppercase tracking-wide transition-all whitespace-nowrap ${
                        detailSubTab === 'evidence' 
                        ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-800/60' 
                        : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/40'
                    }`}
                 >
                    Evidencia Fotográfica
                 </button>
                 <button 
                    onClick={() => setDetailSubTab('comments')}
                    className={`px-4 pb-3 pt-2 rounded-t-md text-xs font-bold uppercase tracking-wide transition-all whitespace-nowrap ${
                        detailSubTab === 'comments' 
                        ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-800/60' 
                        : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/40'
                    }`}
                 >
                    Comentarios del Supervisor
                 </button>
             </div>

             <div className="p-6">
                 {detailSubTab === 'budget' && (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {/* Summary Card */}
                        <div className="bg-blue-900/10 border border-blue-500/20 rounded-xl p-6 flex flex-col md:flex-row justify-between gap-6 md:gap-0">
                            <div className="text-center md:text-left">
                                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">Presupuesto Total</span>
                                <span className="text-2xl font-bold text-blue-400">${selectedProject.budget.toLocaleString()}M</span>
                            </div>
                            <div className="text-center md:text-left">
                                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">Avance Físico</span>
                                <span className={`text-2xl font-bold ${selectedProject.progress >= 80 ? 'text-emerald-400' : 'text-emerald-400'}`}>
                                    {selectedProject.progress}%
                                </span>
                            </div>
                            <div className="text-center md:text-left">
                                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">Fecha de Fin (Estimada)</span>
                                <span className="text-xl font-bold text-slate-200">{selectedProject.endDate || '2025-12-20'}</span>
                            </div>
                        </div>

                        {/* Financial Chart */}
                        {selectedProject.financials ? (
                            renderFinancialChart()
                        ) : (
                            <div className="mt-8 p-8 border border-dashed border-slate-700 rounded-xl text-center text-slate-500">
                                <Activity className="mx-auto mb-2 opacity-50" />
                                No hay datos financieros detallados disponibles para este proyecto.
                            </div>
                        )}
                        
                        {/* Generate Report Button */}
                         <button 
                            onClick={() => { setActiveTab('ai'); handleGenerateReport(); }}
                            className="mt-8 w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-all border border-slate-600"
                        >
                            <FileText size={16} /> Generar Reporte Ejecutivo con IA
                        </button>
                    </div>
                 )}

                 {detailSubTab === 'evidence' && (
                     <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 text-center py-4 text-slate-500">
                        {selectedProject.imageUrl ? (
                            <div className="space-y-4">
                                <div className="rounded-xl overflow-hidden border border-slate-700 shadow-xl bg-black">
                                    <img 
                                        src={selectedProject.imageUrl} 
                                        alt={selectedProject.name} 
                                        className="w-full h-auto object-cover max-h-[300px] hover:scale-105 transition-transform duration-700"
                                    />
                                </div>
                                <div className="flex items-center justify-between text-xs text-slate-400 px-2">
                                    <span className="flex items-center gap-1"><Camera size={12} /> Evidencia reciente</span>
                                    <span>{selectedProject.lastUpdated}</span>
                                </div>
                            </div>
                        ) : (
                             <div className="bg-slate-800/50 w-full h-48 rounded-lg mb-4 flex items-center justify-center border border-slate-700 border-dashed">
                                <div className="flex flex-col items-center">
                                    <Camera size={32} className="mb-2 opacity-50" />
                                    <span className="text-sm">No hay evidencias disponibles</span>
                                </div>
                             </div>
                        )}
                     </div>
                 )}

                 {detailSubTab === 'comments' && (
                     <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                         <div className="space-y-4">
                             <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                                 <div className="flex justify-between items-start mb-2">
                                     <div className="flex items-center gap-2">
                                         <div className="w-6 h-6 rounded-full bg-slate-600 flex items-center justify-center text-xs font-bold text-white">JP</div>
                                         <span className="text-sm font-bold text-slate-200">Juan Pérez (Supervisor)</span>
                                     </div>
                                     <span className="text-[10px] text-slate-500">Hace 2 días</span>
                                 </div>
                                 <p className="text-sm text-slate-400 leading-relaxed">
                                     Se ha completado el colado de la losa en el sector norte. Esperando fraguado para continuar con instalaciones hidráulicas. Sin incidencias mayores.
                                 </p>
                             </div>
                             
                             {selectedProject.alerts && selectedProject.alerts.length > 0 && (
                                <div className="bg-red-900/10 p-4 rounded-lg border border-red-900/30">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-red-800 flex items-center justify-center text-xs font-bold text-white">SYS</div>
                                            <span className="text-sm font-bold text-red-300">Sistema (Alerta Automática)</span>
                                        </div>
                                        <span className="text-[10px] text-red-400">Hace 5 días</span>
                                    </div>
                                    <p className="text-sm text-red-200/80 leading-relaxed">
                                        {selectedProject.alerts[0]}
                                    </p>
                                </div>
                             )}

                             <div className="mt-4 pt-4 border-t border-slate-700">
                                <button className="text-cyan-500 text-xs font-bold flex items-center gap-1 hover:underline">
                                    <MessageSquare size={12} /> Agregar Comentario
                                </button>
                             </div>
                         </div>
                     </div>
                 )}
             </div>

          </div>
        ) : (
          <div className="h-full flex flex-col p-4">
            <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar">
                {/* Chat Display */}
                {aiResponse ? (
                    <div className="space-y-2 animate-in fade-in duration-500">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-cyan-400 text-sm font-bold">
                                <Bot size={16} /> RESPUESTA HIDROS
                            </div>
                            <button 
                                onClick={handleDownloadReport}
                                className="text-xs flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
                                title="Descargar reporte"
                            >
                                <Download size={14} /> Descargar
                            </button>
                        </div>
                        <div className="bg-slate-800/80 p-4 rounded-lg border border-slate-600 text-sm text-slate-200 leading-relaxed shadow-inner markdown-content">
                            <ReactMarkdown>{aiResponse}</ReactMarkdown>
                        </div>
                    </div>
                ) : (
                    <div className="text-center mt-10 space-y-4 opacity-50">
                        <Bot size={40} className="mx-auto text-cyan-500" />
                        <p className="text-sm text-slate-400">
                            {selectedProject 
                                ? "Generando análisis específico para este proyecto..." 
                                : "Pregunta sobre el estado general de la infraestructura, inversiones o alertas."}
                        </p>
                    </div>
                )}
                
                {isLoading && (
                    <div className="flex justify-center items-center py-4 text-cyan-400">
                        <Loader2 size={24} className="animate-spin" />
                        <span className="ml-2 text-sm font-mono animate-pulse">PROCESANDO DATOS...</span>
                    </div>
                )}
            </div>

            {/* Input Area (Only for general query or follow up) */}
            <form onSubmit={handleAiQuery} className="mt-4 pt-4 border-t border-slate-700">
                <div className="relative">
                    <input 
                        type="text" 
                        value={userQuery}
                        onChange={(e) => setUserQuery(e.target.value)}
                        placeholder="Escribe tu consulta..."
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-4 pr-12 py-3 text-sm text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all placeholder-slate-500"
                    />
                    <button 
                        type="submit"
                        disabled={isLoading || !userQuery.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-cyan-500 hover:text-white disabled:opacity-50 transition-colors"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default InfoPanel;
