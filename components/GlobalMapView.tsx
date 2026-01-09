
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Project, ResourceType, ProjectStatus } from '../types';
import * as L from 'leaflet';
import { Layers, Droplets, CloudRain, Waves, Sprout, Leaf, Info, Globe, Flame, Users, DollarSign, Activity, Search, LayoutList, Map as MapIcon, MapPin, ArrowRight, Filter, Settings2, X, ChevronUp, ChevronDown, BarChart3, SlidersHorizontal, TrendingUp } from 'lucide-react';

interface GlobalMapViewProps {
  projects: Project[];
  onNavigateToProject?: (project: Project) => void;
  initialRegionFilter?: string;
}

const GlobalMapView: React.FC<GlobalMapViewProps> = ({ projects, onNavigateToProject, initialRegionFilter }) => {
  const [viewMode, setViewMode] = useState<'map' | 'tracking'>('map');
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  
  const [activeFilter, setActiveFilter] = useState<ResourceType | 'ALL'>('ALL');
  const [selectedRegion, setSelectedRegion] = useState<string>('Todas');
  const [progressFilter, setProgressFilter] = useState<string>('ALL');
  
  const [isHeatmapMode, setIsHeatmapMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Mobile Drawer State: 'none' | 'filters' | 'metrics'
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'filters' | 'metrics'>('none');

  // Handle Initial Region Filter prop
  useEffect(() => {
    if (initialRegionFilter && initialRegionFilter !== 'Todas') {
        setSelectedRegion(initialRegionFilter);
        setViewMode('map');
    }
  }, [initialRegionFilter]);

  // Extract unique regions for dropdown
  const regions = useMemo(() => {
    const uniqueRegions = Array.from(new Set(projects.map(p => p.location.region))).sort();
    return ['Todas', ...uniqueRegions];
  }, [projects]);

  // Initialize Map
  useEffect(() => {
    if (viewMode !== 'map' || !mapContainer.current || mapInstance.current) return;

    const map = L.map(mapContainer.current, {
      center: [19.4326, -99.1332],
      zoom: 11, // Initial zoom level adjusted to CDMX focus
      zoomControl: false,
      attributionControl: false
    });

    // Google Maps Roadmap Layer (Standard View)
    const googleStreets = L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 20,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      attribution: '&copy; Google Maps'
    }).addTo(map);

    const googleHybrid = L.tileLayer('https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
      maxZoom: 20,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      attribution: '&copy; Google Maps'
    });

    const baseMaps = {
        "Mapa": googleStreets,
        "Satélite": googleHybrid
    };

    if (window.innerWidth >= 768) {
        L.control.zoom({ position: 'topright' }).addTo(map);
        L.control.layers(baseMaps, undefined, { position: 'bottomright' }).addTo(map);
    }
    
    layerRef.current = L.layerGroup().addTo(map);
    mapInstance.current = map;

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [viewMode]);

  const filteredProjects = useMemo(() => {
    let result = projects;

    // Region Filter
    if (selectedRegion !== 'Todas') {
        result = result.filter(p => p.location.region === selectedRegion);
    }

    // Resource Type Filter
    if (activeFilter !== 'ALL') {
        result = result.filter(p => p.type === activeFilter);
    }

    // Progress Filter
    if (progressFilter !== 'ALL') {
        switch (progressFilter) {
            case 'CRITICAL_LOW': // < 20%
                result = result.filter(p => p.progress < 20);
                break;
            case 'LOW': // 0-25%
                result = result.filter(p => p.progress >= 0 && p.progress <= 25);
                break;
            case 'MID': // 25-50%
                result = result.filter(p => p.progress > 25 && p.progress <= 50);
                break;
            case 'HIGH': // > 50%
                result = result.filter(p => p.progress > 50);
                break;
            case 'ALMOST': // 75-99%
                result = result.filter(p => p.progress > 75 && p.progress < 100);
                break;
            case 'COMPLETED': // 100%
                result = result.filter(p => p.progress === 100);
                break;
        }
    }
      
    // Text Search Filter
    if (viewMode === 'tracking' && searchQuery) {
        const query = searchQuery.toLowerCase();
        result = result.filter(p => 
            p.name.toLowerCase().includes(query) ||
            p.location.region.toLowerCase().includes(query) ||
            p.type.toLowerCase().includes(query)
        );
    }
    return result;
  }, [projects, activeFilter, selectedRegion, progressFilter, searchQuery, viewMode]);

  // Auto-fit bounds when filtering
  useEffect(() => {
    if (viewMode === 'map' && mapInstance.current && filteredProjects.length > 0) {
        const latLngs = filteredProjects.map(p => [p.location.lat, p.location.lng] as L.LatLngTuple);
        const bounds = L.latLngBounds(latLngs);
        
        // If viewing all projects (no specific region filter), limit zoom to show context but closer than region level
        const isGlobalView = selectedRegion === 'Todas';
        const maxZoom = isGlobalView ? 12 : 16;

        mapInstance.current.fitBounds(bounds, { padding: [50, 50], animate: true, maxZoom: maxZoom });
    }
  }, [filteredProjects, viewMode, selectedRegion, progressFilter]);

  // Handle Filtering and Rendering Zones
  useEffect(() => {
    if (viewMode !== 'map' || !mapInstance.current || !layerRef.current) return;
    
    layerRef.current.clearLayers();
    const maxBudget = Math.max(...filteredProjects.map(p => p.budget), 10); 

    filteredProjects.forEach(project => {
      if (isHeatmapMode) {
        const intensity = Math.max(0.1, project.budget / maxBudget);
        const dynamicRadius = 800 + (intensity * 4200); 
        const outerOpacity = 0.1 + (intensity * 0.2);
        const innerOpacity = 0.3 + (intensity * 0.4);

        L.circle([project.location.lat, project.location.lng], {
          color: 'transparent',
          fillColor: '#f97316', 
          fillOpacity: outerOpacity,
          radius: dynamicRadius
        }).addTo(layerRef.current!);

        L.circle([project.location.lat, project.location.lng], {
          color: 'transparent',
          fillColor: '#ef4444',
          fillOpacity: innerOpacity,
          radius: dynamicRadius * 0.4 
        }).addTo(layerRef.current!);

      } else {
        let color = '#fff';
        let radius = 1500;

        switch (project.type) {
          case ResourceType.POTABLE:
            color = '#06b6d4'; radius = 2000; break;
          case ResourceType.SEWERAGE:
            color = '#64748b'; radius = 1800; break;
          case ResourceType.TREATMENT:
            color = '#10b981'; radius = 2500; break;
          case ResourceType.PLUVIAL:
            color = '#3b82f6'; radius = 2200; break;
          case ResourceType.AGRICULTURAL:
            color = '#f59e0b'; radius = 3000; break;
        }

        L.circle([project.location.lat, project.location.lng], {
          color: 'transparent',
          fillColor: color,
          fillOpacity: 0.3,
          radius: radius
        }).addTo(layerRef.current!);

        L.circleMarker([project.location.lat, project.location.lng], {
          radius: 4,
          fillColor: '#fff',
          color: 'transparent',
          fillOpacity: 0.8
        }).addTo(layerRef.current!);
      }
    });

  }, [filteredProjects, isHeatmapMode, viewMode]);

  const handleGlobalReset = () => {
    setActiveFilter('ALL');
    setSelectedRegion('Todas');
    setProgressFilter('ALL');
    setActiveDrawer('none'); // Close drawer
    if (!mapInstance.current || projects.length === 0) return;
    const latLngs = projects.map(p => [p.location.lat, p.location.lng] as L.LatLngTuple);
    const bounds = L.latLngBounds(latLngs);
    requestAnimationFrame(() => {
        mapInstance.current?.fitBounds(bounds, { padding: [50, 50], animate: true, maxZoom: 12 });
    });
  };

  const getFilterIcon = (type: ResourceType | 'ALL') => {
    switch (type) {
        case ResourceType.POTABLE: return <Droplets size={16} />;
        case ResourceType.SEWERAGE: return <Waves size={16} />;
        case ResourceType.TREATMENT: return <Leaf size={16} />;
        case ResourceType.PLUVIAL: return <CloudRain size={16} />;
        case ResourceType.AGRICULTURAL: return <Sprout size={16} />;
        default: return <Layers size={16} />;
    }
  };

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
        case ProjectStatus.ACTIVE:
            return <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded border border-blue-400">En Progreso</span>;
        case ProjectStatus.COMPLETED:
            return <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded border border-emerald-400">Completado</span>;
        case ProjectStatus.PLANNING:
            return <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded border border-yellow-400">Planeado</span>;
        case ProjectStatus.CRITICAL:
            return <span className="bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-0.5 rounded border border-red-400">Retrasado</span>;
    }
  };

  const getProgressBarColor = (status: ProjectStatus, progress: number) => {
    if (status === ProjectStatus.CRITICAL) return 'bg-red-500';
    if (status === ProjectStatus.PLANNING) return 'bg-yellow-500';
    if (progress === 100) return 'bg-emerald-500';
    return 'bg-blue-500';
  };

  const totalInvestment = filteredProjects.reduce((sum, p) => sum + p.budget, 0);
  const totalBeneficiaries = filteredProjects.reduce((sum, p) => sum + (p.budget * 1250), 0);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  // REUSABLE CONTROLS CONTENT
  const MapControlsContent = () => (
    <>
         <button 
            onClick={handleGlobalReset}
            className="w-full mb-3 py-3 bg-slate-800 hover:bg-cyan-900/40 border border-slate-600 hover:border-cyan-500/50 text-slate-200 hover:text-cyan-300 rounded-lg text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg group"
        >
            <Globe size={16} className="group-hover:rotate-180 transition-transform duration-700" />
            Vista Global
        </button>

        <div className="mb-4">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider mb-2">
                <Filter size={14} /> Filtrar por Región
            </div>
            <select 
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 text-slate-200 text-sm rounded-lg p-3 focus:ring-2 focus:ring-cyan-500 outline-none"
            >
                {regions.map(r => (
                    <option key={r} value={r}>{r}</option>
                ))}
            </select>
        </div>

        <div className="mb-4">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider mb-2">
                <TrendingUp size={14} /> Nivel de Avance
            </div>
            <select 
                value={progressFilter}
                onChange={(e) => setProgressFilter(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 text-slate-200 text-sm rounded-lg p-3 focus:ring-2 focus:ring-cyan-500 outline-none"
            >
                <option value="ALL">Todos los Proyectos</option>
                <option value="CRITICAL_LOW">Rezago Crítico (&lt; 20%)</option>
                <option value="LOW">Iniciando (0% - 25%)</option>
                <option value="MID">En Desarrollo (25% - 50%)</option>
                <option value="HIGH">Avanzado (&gt; 50%)</option>
                <option value="ALMOST">Casi Terminado (75% - 99%)</option>
                <option value="COMPLETED">Completado (100%)</option>
            </select>
        </div>

        <button 
            onClick={() => setIsHeatmapMode(!isHeatmapMode)}
            className={`w-full mb-4 py-3 border rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
            isHeatmapMode 
                ? 'bg-orange-900/40 border-orange-500/50 text-orange-400' 
                : 'bg-slate-800 border-slate-600 text-slate-400 hover:text-white'
            }`}
        >
            <Flame size={16} className={isHeatmapMode ? 'animate-pulse' : ''} />
            {isHeatmapMode ? 'Inversión Activa' : 'Activar Mapa de Calor'}
        </button>

        <div className="flex items-center gap-2 mb-4 text-cyan-400 font-bold text-sm uppercase tracking-wider border-b border-slate-700 pb-2">
            <Layers size={18} /> Capas de Recursos
        </div>

        <div className="space-y-2">
            {(['ALL', ...Object.values(ResourceType)] as const).map((type) => (
                <button
                    key={type}
                    onClick={() => setActiveFilter(type)}
                    className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-xs font-medium transition-all ${
                        activeFilter === type 
                        ? 'bg-cyan-900/40 text-cyan-300 border border-cyan-500/30' 
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'
                    }`}
                >
                    <div className="flex items-center gap-2">
                        {getFilterIcon(type)}
                        {type === 'ALL' ? 'Vista General' : type}
                    </div>
                    {activeFilter === type && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>}
                </button>
            ))}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-700">
            <div className="flex items-center gap-2 text-slate-300 text-xs mb-1">
                <Info size={14} /> Impacto Visual
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">
                {isHeatmapMode 
                ? 'La intensidad y el radio de calor son proporcionales a la inversión (presupuesto) del proyecto.'
                : 'Las zonas iluminadas representan el radio de influencia directa de los proyectos activos.'}
            </p>
        </div>
    </>
  );

  // REUSABLE METRICS CONTENT
  const MetricsContent = () => (
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800/50 p-4 rounded-xl border border-blue-900/50 flex flex-col items-center justify-center text-center">
             <DollarSign size={24} className="text-blue-400 mb-2" />
             <span className="text-xs text-slate-400 uppercase tracking-wider mb-1">Inversión</span>
             <span className="text-2xl font-mono text-white font-bold">${totalInvestment.toFixed(0)}M</span>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-xl border border-emerald-900/50 flex flex-col items-center justify-center text-center">
             <Users size={24} className="text-emerald-400 mb-2" />
             <span className="text-xs text-slate-400 uppercase tracking-wider mb-1">Beneficiarios</span>
             <span className="text-2xl font-mono text-white font-bold">{formatNumber(totalBeneficiaries)}</span>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-xl border border-cyan-900/50 flex flex-col items-center justify-center text-center col-span-2">
             <Activity size={24} className="text-cyan-400 mb-2" />
             <span className="text-xs text-slate-400 uppercase tracking-wider mb-1">Proyectos Visualizados</span>
             <span className="text-3xl font-mono text-white font-bold">{filteredProjects.length}</span>
        </div>
      </div>
  );

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-50 overflow-hidden">
      
      {/* --- DESKTOP VIEW HEADER --- */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[500] bg-white/90 backdrop-blur-md border border-slate-200 shadow-lg rounded-full p-1 flex items-center gap-1 hidden md:flex">
         <button 
           onClick={() => setViewMode('map')}
           className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'map' ? 'bg-slate-900 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}
         >
            <MapIcon size={16} /> Mapa
         </button>
         <button 
           onClick={() => setViewMode('tracking')}
           className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'tracking' ? 'bg-slate-900 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}
         >
            <LayoutList size={16} /> Seguimiento
         </button>
      </div>

      {viewMode === 'map' ? (
        <>
            <div ref={mapContainer} className="absolute inset-0 z-0 bg-slate-900" />

            {/* Desktop Overlay Header - HIDDEN ON MOBILE */}
            <div className="hidden md:block absolute top-6 left-6 z-[400] pointer-events-none">
                <h2 className="text-3xl font-bold brand-font text-white drop-shadow-lg">MAPA ESTRATÉGICO</h2>
                <p className="text-sm text-slate-300 bg-slate-900/50 px-2 py-1 rounded backdrop-blur-md inline-block mt-1">
                    {isHeatmapMode ? 'Intensidad proporcional al presupuesto' : 'Análisis de cobertura y distribución'}
                    {selectedRegion !== 'Todas' && <span className="text-cyan-400 font-bold ml-1">({selectedRegion})</span>}
                </p>
            </div>

            {/* Desktop Floating Control Panel - HIDDEN ON MOBILE */}
            <div className="hidden md:block absolute top-6 right-16 z-[400] w-64 glass-panel rounded-xl p-4 border border-slate-700 shadow-2xl bg-slate-900/80">
                <MapControlsContent />
            </div>

            {/* Desktop Bottom Stats - HIDDEN ON MOBILE */}
            <div className="absolute top-4 left-0 right-0 z-[400] flex justify-center pointer-events-none px-4 md:top-auto md:bottom-6 hidden md:flex">
                <div className="glass-panel px-4 py-2 md:px-6 md:py-4 rounded-xl flex gap-4 md:gap-12 items-center shadow-2xl backdrop-blur-xl border border-slate-700/50 bg-slate-900/80 max-w-full overflow-x-auto">
                    <div className="text-center group min-w-[50px]">
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold flex items-center justify-center gap-1">
                            <DollarSign size={10} className="text-blue-400" /> <span className="hidden sm:inline">Inversión</span>
                        </p>
                        <p className="text-base md:text-2xl font-mono text-white mt-0.5 group-hover:text-blue-400 transition-colors">
                            ${totalInvestment.toFixed(0)}<span className="text-xs">M</span>
                        </p>
                    </div>
                    <div className="w-px h-6 bg-slate-700"></div>
                    <div className="text-center group min-w-[50px]">
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold flex items-center justify-center gap-1">
                            <Users size={10} className="text-emerald-400" /> <span className="hidden sm:inline">Beneficiarios</span>
                        </p>
                        <p className="text-base md:text-2xl font-mono text-white mt-0.5 group-hover:text-emerald-400 transition-colors">
                            {formatNumber(totalBeneficiaries)}
                        </p>
                    </div>
                     <div className="w-px h-6 bg-slate-700"></div>
                    <div className="text-center group min-w-[50px]">
                         <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold flex items-center justify-center gap-1">
                            <Activity size={10} className="text-cyan-400" /> <span className="hidden sm:inline">Proyectos</span>
                        </p>
                        <p className="text-base md:text-2xl font-mono text-white mt-0.5 group-hover:text-cyan-400 transition-colors">
                            {filteredProjects.length}
                        </p>
                    </div>
                </div>
            </div>

            {/* MOBILE: Bottom Navigation Dock (Clean Screen Design) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-[500] bg-slate-900/95 backdrop-blur-md border-t border-slate-800 pb-6 pt-3 px-4 flex justify-between items-center shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
                 <button 
                    onClick={() => setViewMode('map')}
                    className={`flex flex-col items-center gap-1 ${viewMode === 'map' ? 'text-cyan-400' : 'text-slate-500'}`}
                 >
                    <MapIcon size={20} />
                    <span className="text-[10px] font-medium">Mapa</span>
                 </button>
                 
                 <button 
                    onClick={() => setViewMode('tracking')}
                    className={`flex flex-col items-center gap-1 ${viewMode === 'tracking' ? 'text-cyan-400' : 'text-slate-500'}`}
                 >
                    <LayoutList size={20} />
                    <span className="text-[10px] font-medium">Lista</span>
                 </button>

                 <div className="w-px h-8 bg-slate-800 mx-2"></div>

                 <button 
                    onClick={() => setActiveDrawer(activeDrawer === 'filters' ? 'none' : 'filters')}
                    className={`flex flex-col items-center gap-1 ${activeDrawer === 'filters' ? 'text-cyan-400' : 'text-slate-500'}`}
                 >
                    <SlidersHorizontal size={20} />
                    <span className="text-[10px] font-medium">Filtros</span>
                 </button>

                 <button 
                    onClick={() => setActiveDrawer(activeDrawer === 'metrics' ? 'none' : 'metrics')}
                    className={`flex flex-col items-center gap-1 ${activeDrawer === 'metrics' ? 'text-cyan-400' : 'text-slate-500'}`}
                 >
                    <BarChart3 size={20} />
                    <span className="text-[10px] font-medium">Métricas</span>
                 </button>
            </div>

            {/* MOBILE: Generic Bottom Drawer */}
            {activeDrawer !== 'none' && (
                <div className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm md:hidden animate-in fade-in duration-200">
                    <div 
                        className="absolute bottom-0 left-0 right-0 bg-slate-900 rounded-t-3xl p-6 pb-24 border-t border-slate-700 shadow-2xl animate-in slide-in-from-bottom duration-300 max-h-[70vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-center mb-4" onClick={() => setActiveDrawer('none')}>
                            <div className="w-12 h-1.5 bg-slate-700 rounded-full cursor-pointer"></div>
                        </div>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-white font-bold brand-font text-xl">
                                {activeDrawer === 'filters' ? 'Configuración de Mapa' : 'Métricas Clave'}
                            </h3>
                            <button onClick={() => setActiveDrawer('none')} className="text-slate-400 hover:text-white p-1 rounded-full bg-slate-800">
                                <X size={20} />
                            </button>
                        </div>
                        
                        {activeDrawer === 'filters' && <MapControlsContent />}
                        {activeDrawer === 'metrics' && <MetricsContent />}

                    </div>
                    <div className="absolute inset-0 z-[-1]" onClick={() => setActiveDrawer('none')}></div>
                </div>
            )}
        </>
      ) : (
        // Tracking View Layout
        <div className="w-full h-full overflow-y-auto pt-4 pb-24 md:pt-24 md:pb-8 px-4 md:px-8 bg-slate-50 text-slate-900 animate-in fade-in slide-in-from-bottom-4 duration-300 relative">
            
            {/* Mobile Bottom Nav in Tracking View (Simplified) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-[500] bg-slate-900/95 backdrop-blur-md border-t border-slate-800 pb-6 pt-3 px-4 flex justify-around items-center shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
                 <button 
                    onClick={() => setViewMode('map')}
                    className={`flex flex-col items-center gap-1 ${viewMode === 'map' ? 'text-cyan-400' : 'text-slate-500'}`}
                 >
                    <MapIcon size={20} />
                    <span className="text-[10px] font-medium">Mapa</span>
                 </button>
                 <button 
                    onClick={() => setViewMode('tracking')}
                    className={`flex flex-col items-center gap-1 ${viewMode === 'tracking' ? 'text-cyan-400' : 'text-slate-500'}`}
                 >
                    <LayoutList size={20} />
                    <span className="text-[10px] font-medium">Lista</span>
                 </button>
            </div>

            <div className="max-w-7xl mx-auto pt-4 md:pt-0">
                <div className="mb-6 md:mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900 brand-font">Seguimiento de Proyectos</h2>
                    <p className="text-slate-500 mt-2 text-sm md:text-base">Visualice el avance y evidencia en tiempo real.</p>
                </div>

                {/* Search Bar */}
                <div className="relative mb-8">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="text-slate-400" size={20} />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Buscar proyecto por nombre, región o tipo..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm text-slate-700"
                    />
                </div>

                {/* Projects Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.map((project) => (
                        <div 
                            key={project.id} 
                            className="bg-white rounded-xl border border-slate-200 shadow-sm p-0 hover:shadow-lg transition-all group relative cursor-pointer overflow-hidden"
                            onClick={() => onNavigateToProject && onNavigateToProject(project)}
                        >
                            {/* Project Image Header */}
                            <div className="h-32 w-full relative bg-slate-200">
                                {project.imageUrl ? (
                                    <img 
                                        src={project.imageUrl} 
                                        alt={project.name} 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                                        <MapIcon size={32} opacity={0.5} />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                <div className="absolute bottom-3 left-4 text-white font-bold text-shadow-sm truncate pr-4 w-full">
                                    {project.location.region}
                                </div>
                                <div className="absolute top-3 right-3">
                                    {getStatusBadge(project.status)}
                                </div>
                            </div>

                            <div className="p-5">
                                <div className="flex justify-between items-start mb-2 pr-2">
                                    <h3 className="font-bold text-slate-900 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2 min-h-[2.5rem]">{project.name}</h3>
                                </div>
                                
                                <div className="mb-3 flex items-center gap-2">
                                    <span className="text-xs text-slate-500 font-medium px-2 py-0.5 bg-slate-100 rounded-full">{project.type.split('/')[0]}</span>
                                </div>
                                
                                <div className="mt-4">
                                    <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full ${getProgressBarColor(project.status, project.progress)}`} 
                                            style={{ width: `${project.progress}%` }}
                                        ></div>
                                    </div>
                                    <div className="flex justify-between mt-2">
                                        <span className="text-xs font-bold text-slate-600 flex items-center gap-1 group-hover:text-blue-500 transition-colors">
                                            Ver Detalles <ArrowRight size={12} />
                                        </span>
                                        <span className="text-xs font-medium text-slate-500">{project.progress}%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredProjects.length === 0 && (
                    <div className="text-center py-20 text-slate-400">
                        <p>No se encontraron proyectos que coincidan con la búsqueda.</p>
                    </div>
                )}
            </div>
        </div>
      )}

    </div>
  );
};

export default GlobalMapView;
