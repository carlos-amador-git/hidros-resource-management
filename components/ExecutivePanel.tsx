import React, { useMemo, useState } from 'react';
import { Project, ProjectStatus, SystemStats } from '../types';
import { TrendingUp, TrendingDown, ChevronRight, X } from 'lucide-react';

interface ExecutivePanelProps {
  projects: Project[];
  stats: SystemStats;
  onProjectClick?: (project: Project) => void;
  onNavigateToGlobalMap?: (region: string) => void;
}

type ModalType = 'investment' | 'projects' | 'infrastructure' | 'efficiency' | null;

const ExecutivePanel: React.FC<ExecutivePanelProps> = ({ projects, stats, onProjectClick, onNavigateToGlobalMap }) => {
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  // Calculate Chart Data
  const statusCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {
      [ProjectStatus.ACTIVE]: 0,
      [ProjectStatus.COMPLETED]: 0,
      [ProjectStatus.PLANNING]: 0,
      [ProjectStatus.CRITICAL]: 0 
    };
    projects.forEach(p => {
        if (counts[p.status] !== undefined) {
            counts[p.status]++;
        }
    });
    return counts;
  }, [projects]);

  const regionInvestments = useMemo(() => {
    const regions: Record<string, number> = {};
    projects.forEach(p => {
      if (!regions[p.location.region]) regions[p.location.region] = 0;
      regions[p.location.region] += p.budget;
    });
    return Object.entries(regions).sort((a: [string, number], b: [string, number]) => b[1] - a[1]);
  }, [projects]);

  const maxInvestment = regionInvestments.length > 0 ? Math.max(...regionInvestments.map(r => r[1])) : 0;

  // --- Modal Content Helpers ---

  // 2. Critical Projects List
  const criticalProjects = useMemo(() => projects.filter(p => p.status === ProjectStatus.CRITICAL || p.status === ProjectStatus.ACTIVE), [projects]);

  // 3. Infrastructure Data
  const infraData = [
      { name: 'Pozos', count: 6800, color: '#3b82f6' },
      { name: 'Presas/Bordos', count: 2100, color: '#10b981' },
      { name: 'Canales/Ductos', count: 4500, color: '#f59e0b' },
      { name: 'Plantas de Tratamiento', count: 120, color: '#ef4444' },
      { name: 'Redes de Distribución', count: 2260, color: '#a855f7' }
  ];

  const projectStatusColors: Record<string, string> = {
      [ProjectStatus.ACTIVE]: '#3b82f6',
      [ProjectStatus.COMPLETED]: '#10b981',
      [ProjectStatus.PLANNING]: '#f59e0b',
      [ProjectStatus.CRITICAL]: '#ef4444'
  };

  // Helper to render Donut Chart using Circles
  const renderDonutChart = (
    data: { label: string; value: number; color: string }[], 
    totalValue: number,
    thickness: number = 12
  ) => {
    let offset = 0;
    const radius = 40;
    const circum = 2 * Math.PI * radius;
    // Gap size in circumference units (approx 1% of circle)
    const gap = totalValue > 0 ? 2 : 0; 

    return (
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
            {/* Track Background */}
            <circle cx="50" cy="50" r={radius} fill="transparent" stroke="#1e293b" strokeWidth={thickness} />
            
            {data.map((item, i) => {
                if (item.value === 0) return null;
                const pct = totalValue > 0 ? item.value / totalValue : 0;
                const segmentTotalLength = pct * circum;
                // Subtract gap from visible length, ensure it's not negative
                const visibleLength = Math.max(0, segmentTotalLength - gap);
                const currentOffset = offset;
                
                offset += segmentTotalLength;
                
                return (
                    <circle 
                        key={i}
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                        stroke={item.color}
                        strokeWidth={thickness}
                        strokeDasharray={`${visibleLength} ${circum - visibleLength}`}
                        strokeDashoffset={-currentOffset}
                        className="transition-all duration-300 hover:opacity-90"
                    />
                );
            })}
        </svg>
    );
  };

  return (
    <div className="h-full flex flex-col gap-6 overflow-y-auto custom-scrollbar p-1 relative">
      
      <div className="mb-2">
        <h2 className="text-3xl font-bold text-white brand-font">Panel Ejecutivo</h2>
        <p className="text-slate-400 mt-1">
            Información clave para la toma de decisiones estratégicas sobre la infraestructura hidráulica del estado. <span className="text-blue-400 font-semibold">Haz clic en cada recuadro para ver el detalle.</span>
        </p>
      </div>

      {/* Top Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Investment Card */}
        <div 
            onClick={() => setActiveModal('investment')}
            className="glass-panel p-6 rounded-2xl border border-slate-700/50 hover:border-blue-500/50 hover:bg-slate-800/60 transition-all cursor-pointer group relative overflow-hidden"
        >
           <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight size={20} className="text-blue-400" />
           </div>
           <div className="flex justify-between items-start mb-4">
               <h3 className="text-sm font-semibold text-slate-400">Inversión Total (Proyectado)</h3>
           </div>
           <div className="flex items-baseline gap-2">
               <span className="text-3xl font-bold text-white">${stats.totalInvestment.toLocaleString()} M</span>
           </div>
           <div className="mt-2 flex items-center text-xs font-medium text-emerald-400">
               <TrendingUp size={14} className="mr-1" />
               +5.2% vs año anterior
           </div>
        </div>

        {/* Active Projects Card */}
        <div 
            onClick={() => setActiveModal('projects')}
            className="glass-panel p-6 rounded-2xl border border-slate-700/50 hover:border-cyan-500/50 hover:bg-slate-800/60 transition-all cursor-pointer group relative overflow-hidden"
        >
           <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight size={20} className="text-cyan-400" />
           </div>
           <div className="flex justify-between items-start mb-4">
               <h3 className="text-sm font-semibold text-slate-400">Proyectos Activos</h3>
           </div>
           <div className="flex items-baseline gap-2">
               <span className="text-4xl font-bold text-white">{stats.activeProjects}</span>
           </div>
           <div className="mt-2 flex items-center text-xs font-medium text-slate-400">
               <span className="text-slate-500 mr-2">{stats.criticalAlerts} en fase crítica</span>
           </div>
        </div>

        {/* Infrastructure Card */}
        <div 
            onClick={() => setActiveModal('infrastructure')}
            className="glass-panel p-6 rounded-2xl border border-slate-700/50 hover:border-orange-500/50 hover:bg-slate-800/60 transition-all cursor-pointer group relative overflow-hidden"
        >
           <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight size={20} className="text-orange-400" />
           </div>
           <div className="flex justify-between items-start mb-4">
               <h3 className="text-sm font-semibold text-slate-400">Infraestructura Registrada</h3>
           </div>
           <div className="flex items-baseline gap-2">
               <span className="text-4xl font-bold text-white">15,780</span>
           </div>
           <div className="mt-2 text-xs text-slate-500">
               Pozos, presas, canales, etc.
           </div>
        </div>

        {/* Efficiency Card */}
        <div 
            onClick={() => setActiveModal('efficiency')}
            className="glass-panel p-6 rounded-2xl border border-slate-700/50 hover:border-emerald-500/50 hover:bg-slate-800/60 transition-all cursor-pointer group relative overflow-hidden"
        >
           <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight size={20} className="text-emerald-400" />
           </div>
           <div className="flex justify-between items-start mb-4">
               <h3 className="text-sm font-semibold text-slate-400">Eficiencia Hídrica Promedio</h3>
           </div>
           <div className="flex items-baseline gap-2">
               <span className="text-4xl font-bold text-white">{stats.efficiencyScore}%</span>
           </div>
           <div className="mt-2 flex items-center text-xs font-medium text-red-400">
               <TrendingDown size={14} className="mr-1" />
               -2% vs meta anual
           </div>
        </div>
      </div>

      {/* Bottom Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 flex-1 min-h-[400px]">
        
        {/* Pie Chart Panel (2 cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-700/50 flex flex-col">
            <h3 className="text-lg font-bold text-slate-200 mb-6">Estado de Proyectos</h3>
            
            <div className="flex-1 flex flex-col items-center justify-center relative">
                 <div className="relative w-64 h-64">
                    {renderDonutChart(
                        Object.entries(statusCounts).map(([status, count]) => ({
                            label: status,
                            value: count as number,
                            color: projectStatusColors[status] || '#94a3b8'
                        })),
                        (Object.values(statusCounts) as number[]).reduce((a, b) => a + b, 0)
                    )}
                    
                    {/* Center Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-4xl font-bold text-white">{projects.length}</span>
                        <span className="text-xs text-slate-400 uppercase">Total</span>
                    </div>
                 </div>

                 {/* Legend */}
                 <div className="grid grid-cols-2 gap-x-8 gap-y-3 mt-8">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                        <span className="w-8 h-3 bg-blue-500 rounded-sm"></span> En Progreso
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                        <span className="w-8 h-3 bg-emerald-500 rounded-sm"></span> Completado
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                        <span className="w-8 h-3 bg-yellow-500 rounded-sm"></span> Planeado
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                        <span className="w-8 h-3 bg-red-500 rounded-sm"></span> Retrasado
                    </div>
                 </div>
            </div>
        </div>

        {/* Bar Chart Panel (3 cols) */}
        <div className="lg:col-span-3 glass-panel p-6 rounded-2xl border border-slate-700/50 flex flex-col">
            <h3 className="text-lg font-bold text-slate-200 mb-2">Inversión por Región (Millones de MXN)</h3>
            <p className="text-xs text-slate-500 mb-6">Haz clic en una región para ver los proyectos asociados en el mapa.</p>
            
            {/* Desktop View: Column Chart */}
            <div className="hidden md:flex flex-1 flex-col justify-end pt-8 pb-4 px-2">
                <div className="flex items-end justify-between h-full gap-4 relative">
                    {/* Y-Axis Grid Lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                        <div className="w-full h-px bg-slate-400"></div>
                        <div className="w-full h-px bg-slate-400"></div>
                        <div className="w-full h-px bg-slate-400"></div>
                        <div className="w-full h-px bg-slate-400"></div>
                        <div className="w-full h-px bg-slate-400"></div>
                    </div>
                    
                    {/* Y-Axis Labels */}
                    <div className="absolute -left-10 inset-y-0 flex flex-col justify-between text-[10px] text-slate-500 py-1 text-right w-8">
                         <span>${Math.ceil(maxInvestment)}M</span>
                         <span>${Math.ceil(maxInvestment * 0.75)}M</span>
                         <span>${Math.ceil(maxInvestment * 0.5)}M</span>
                         <span>${Math.ceil(maxInvestment * 0.25)}M</span>
                         <span>$0M</span>
                    </div>

                    {/* Bars */}
                    {regionInvestments.map(([region, amount]) => {
                        const heightPct = maxInvestment > 0 ? (amount / maxInvestment) * 100 : 0;
                        return (
                            <div 
                                key={region} 
                                className="flex flex-col items-center flex-1 h-full justify-end group z-10 cursor-pointer"
                                onClick={() => onNavigateToGlobalMap && onNavigateToGlobalMap(region)}
                            >
                                <div className="relative w-full max-w-[60px] flex flex-col justify-end h-full">
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none border border-slate-600">
                                        ${amount.toFixed(1)}M
                                    </div>
                                    <div 
                                        className="w-full bg-blue-500 hover:bg-cyan-400 rounded-t-md transition-all duration-300 ease-out"
                                        style={{ height: `${heightPct}%` }}
                                    ></div>
                                </div>
                                <span className="text-[10px] text-slate-400 mt-3 text-center truncate w-full group-hover:text-cyan-400 transition-colors">{region}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Mobile View: Vertical List (Horizontal Bars) */}
            <div className="md:hidden flex flex-col gap-4 pt-4">
                {regionInvestments.map(([region, amount]) => {
                    const widthPct = maxInvestment > 0 ? (amount / maxInvestment) * 100 : 0;
                    return (
                        <div 
                            key={region}
                            className="w-full cursor-pointer group"
                            onClick={() => onNavigateToGlobalMap && onNavigateToGlobalMap(region)}
                        >
                            <div className="flex justify-between items-center text-xs mb-1.5">
                                <span className="text-slate-300 font-medium group-hover:text-cyan-400 transition-colors">{region}</span>
                                <span className="text-slate-400 group-hover:text-white transition-colors font-mono">${amount.toFixed(1)}M</span>
                            </div>
                            <div className="w-full bg-slate-800/50 rounded-full h-3 overflow-hidden border border-slate-700/50">
                                <div 
                                    className="h-full bg-gradient-to-r from-blue-600 to-blue-400 group-hover:from-cyan-500 group-hover:to-cyan-300 transition-all duration-500 rounded-full relative"
                                    style={{ width: `${widthPct}%` }}
                                >
                                    {/* Shine effect */}
                                    <div className="absolute inset-0 bg-white/20"></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

      </div>

      {/* --- MODALS --- */}
      {activeModal && (
        <div className="fixed inset-0 z-[1000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center p-6 border-b border-slate-800 sticky top-0 bg-slate-900/95 backdrop-blur z-10">
                    <h2 className="text-xl font-bold text-white brand-font">
                        {activeModal === 'investment' && 'Inversión Programada vs. Ejecutada (Millones de MXN)'}
                        {activeModal === 'projects' && 'Proyectos Activos y Críticos: Desglose'}
                        {activeModal === 'infrastructure' && `Desglose del Inventario de Infraestructura (${stats.infraTotal || '15,780'} Unidades)`}
                        {activeModal === 'efficiency' && `Análisis de la Eficiencia Hídrica Promedio (${stats.efficiencyScore}%)`}
                    </h2>
                    <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6">
                    
                    {/* MODAL: INVESTMENT */}
                    {activeModal === 'investment' && (
                        <div>
                            <p className="text-slate-400 mb-6">Muestra la curva de gasto planificado frente al gasto real ejecutado trimestralmente.</p>
                            <div className="h-64 bg-slate-800/50 rounded-xl p-4 relative flex items-end">
                                {/* Simple SVG Line Chart */}
                                <svg viewBox="0 0 400 200" className="w-full h-full">
                                    {/* Grid */}
                                    <line x1="0" y1="50" x2="400" y2="50" stroke="#334155" strokeWidth="1" />
                                    <line x1="0" y1="100" x2="400" y2="100" stroke="#334155" strokeWidth="1" />
                                    <line x1="0" y1="150" x2="400" y2="150" stroke="#334155" strokeWidth="1" />
                                    
                                    {/* Planned Line (Blue) */}
                                    <polyline 
                                        points="50,90 150,40 250,70 350,40" 
                                        fill="none" 
                                        stroke="#3b82f6" 
                                        strokeWidth="3" 
                                    />
                                    {/* Executed Line (Green) */}
                                    <polyline 
                                        points="50,110 150,50 250,90 350,60" 
                                        fill="none" 
                                        stroke="#10b981" 
                                        strokeWidth="3" 
                                    />
                                    
                                    {/* Dots */}
                                    {[90, 40, 70, 40].map((y, i) => <circle key={`p${i}`} cx={50 + i*100} cy={y} r="4" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" />)}
                                    {[110, 50, 90, 60].map((y, i) => <circle key={`e${i}`} cx={50 + i*100} cy={y} r="4" fill="#1e293b" stroke="#10b981" strokeWidth="2" />)}
                                </svg>
                                
                                <div className="absolute inset-x-0 bottom-0 flex justify-between px-[12%] text-xs text-slate-400">
                                    <span>Q1</span><span>Q2</span><span>Q3</span><span>Q4</span>
                                </div>
                            </div>
                            <div className="flex justify-center gap-6 mt-4">
                                <div className="flex items-center gap-2 text-sm text-slate-300"><span className="w-4 h-1 bg-blue-500"></span> Programada (MXN)</div>
                                <div className="flex items-center gap-2 text-sm text-slate-300"><span className="w-4 h-1 bg-emerald-500"></span> Ejecutada (MXN)</div>
                            </div>
                            
                            <div className="mt-6 bg-slate-800/30 p-4 rounded-lg">
                                <h4 className="text-white font-bold mb-2">Resumen Ejecutivo</h4>
                                <p className="text-sm text-slate-300">
                                    El índice de ejecución acumulado es del 88% respecto a lo programado, lo que indica una ligera demora en la liberación de fondos para el Q3 y Q4.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* MODAL: PROJECTS */}
                    {activeModal === 'projects' && (
                        <div>
                            <p className="text-slate-400 mb-4">
                                De los {stats.activeProjects} proyectos activos, estos requieren atención inmediata debido a retrasos o problemas presupuestarios/técnicos. (Click en el nombre para ir al detalle).
                            </p>
                            <div className="overflow-x-auto rounded-lg border border-slate-700">
                                <table className="w-full text-left text-sm text-slate-300">
                                    <thead className="bg-slate-800 text-xs uppercase text-slate-400 font-bold">
                                        <tr>
                                            <th className="px-4 py-3">Nombre del Proyecto</th>
                                            <th className="px-4 py-3">Región</th>
                                            <th className="px-4 py-3">Tipo</th>
                                            <th className="px-4 py-3 text-right">Avance</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-700 bg-slate-900/50">
                                        {criticalProjects.map((proj) => (
                                            <tr key={proj.id} className="hover:bg-slate-800/50 transition-colors cursor-pointer" onClick={() => onProjectClick && onProjectClick(proj)}>
                                                <td className="px-4 py-3 font-medium text-blue-400 hover:underline">
                                                    {proj.name}
                                                    {proj.status === ProjectStatus.CRITICAL && <span className="ml-2 text-[10px] bg-red-900/50 text-red-300 px-1.5 py-0.5 rounded border border-red-500/30">Crítico</span>}
                                                </td>
                                                <td className="px-4 py-3">{proj.location.region}</td>
                                                <td className="px-4 py-3 truncate max-w-[150px]">{proj.type}</td>
                                                <td className={`px-4 py-3 text-right font-bold ${proj.progress < 50 ? 'text-red-400' : 'text-emerald-400'}`}>{proj.progress}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* MODAL: INFRASTRUCTURE */}
                    {activeModal === 'infrastructure' && (
                        <div className="flex flex-col md:flex-row gap-8">
                            <div className="w-full md:w-1/3 flex flex-col items-center">
                                {/* Donut Chart */}
                                <div className="w-48 h-48 relative">
                                    {renderDonutChart(
                                        infraData.map(item => ({ label: item.name, value: item.count, color: item.color })),
                                        infraData.reduce((acc, curr) => acc + curr.count, 0)
                                    )}
                                </div>
                            </div>
                            <div className="w-full md:w-2/3">
                                <h4 className="text-blue-400 font-bold mb-4 uppercase text-sm">Inventario por Categoría</h4>
                                <div className="space-y-0 border border-slate-700 rounded-lg overflow-hidden">
                                    <div className="flex justify-between bg-slate-800/80 px-4 py-2 text-xs font-bold text-slate-400 uppercase">
                                        <span>Tipo de Infraestructura</span>
                                        <span>Cantidad</span>
                                    </div>
                                    {infraData.map((item, i) => (
                                        <div key={i} className="flex justify-between px-4 py-3 border-t border-slate-700 bg-slate-900/50 hover:bg-slate-800/50">
                                            <div className="flex items-center gap-2">
                                                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: item.color }}></span>
                                                <span className="text-slate-200 text-sm font-medium">{item.name}</span>
                                            </div>
                                            <span className="font-mono font-bold text-white">{item.count.toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500 mt-2 text-right">Nota: Se excluyen las tomas domiciliarias.</p>
                            </div>
                        </div>
                    )}

                    {/* MODAL: EFFICIENCY */}
                    {activeModal === 'efficiency' && (
                        <div>
                            <p className="text-slate-400 mb-6">
                                La eficiencia total del {stats.efficiencyScore}% está 2 puntos por debajo de la meta anual (70%).
                            </p>

                            <div className="bg-blue-900/10 border border-blue-500/20 p-6 rounded-xl mb-8 flex justify-around text-center">
                                <div>
                                    <h4 className="text-blue-400 font-bold text-lg mb-1">Comparativa Anual</h4>
                                </div>
                                <div>
                                    <span className="block text-3xl font-bold text-white">{stats.efficiencyScore}%</span>
                                    <span className="text-xs text-slate-400 uppercase">Actual ({stats.efficiencyScore}%)</span>
                                </div>
                                <div>
                                    <span className="block text-3xl font-bold text-slate-200">70%</span>
                                    <span className="text-xs text-blue-400 uppercase font-bold">Meta (70%)</span>
                                </div>
                                <div>
                                    <span className="block text-3xl font-bold text-slate-500">65%</span>
                                    <span className="text-xs text-slate-500 uppercase">Año Anterior (65%)</span>
                                </div>
                            </div>

                            <h4 className="text-blue-400 font-bold mb-4 text-lg">Eficiencia por Sector de Uso</h4>
                            <div className="space-y-6">
                                {[
                                    { label: 'Uso Agrícola', val: 75, target: 80, color: 'bg-red-500' },
                                    { label: 'Uso Urbano (Operadores)', val: 60, target: 65, color: 'bg-red-500' },
                                    { label: 'Uso Industrial', val: 85, target: 82, color: 'bg-emerald-500' }
                                ].map((sector, i) => (
                                    <div key={i}>
                                        <div className="flex justify-between mb-1 text-sm">
                                            <span className="font-bold text-slate-200">{sector.label} ({sector.val}%)</span>
                                            <span className="text-slate-500 text-xs">Meta: {sector.target}%</span>
                                        </div>
                                        <div className="h-3 bg-slate-700 rounded-full overflow-hidden relative">
                                            <div 
                                                className={`h-full ${sector.color} rounded-full`} 
                                                style={{ width: `${sector.val}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 p-4 bg-slate-800 rounded-lg border-l-4 border-yellow-500">
                                <p className="text-sm text-slate-300">
                                    <strong className="text-white">Acciones:</strong> Se debe priorizar la inversión en la modernización de redes en el sector Urbano para reducir pérdidas.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default ExecutivePanel;