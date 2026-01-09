
import React, { useState } from 'react';
import ProjectMap from './components/ProjectMap';
import InfoPanel from './components/InfoPanel';
import NotificationsPanel from './components/NotificationsPanel';
import StatsBar from './components/StatsBar';
import GlobalMapView from './components/GlobalMapView';
import ExecutivePanel from './components/ExecutivePanel';
import { MOCK_PROJECTS, INITIAL_STATS } from './constants';
import { Project } from './types';
import { LayoutDashboard, Menu, Globe, Settings, Bell, X, Map } from 'lucide-react';

const App: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeView, setActiveView] = useState<'executive' | 'map' | 'global-map'>('global-map');
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [initialGlobalRegion, setInitialGlobalRegion] = useState<string>('Todas');

  const handleProjectSelect = (project: Project) => {
    setSelectedProject(project);
    setShowNotifications(false);
    setActiveView('map');
  };

  // Navigates to Global Map filtered by a specific region (from Executive Panel)
  const handleFilterByRegion = (region: string) => {
    setInitialGlobalRegion(region);
    setActiveView('global-map');
  };

  const handleOpenNotifications = () => {
    // Switch to map view if not already there to show panel overlay
    if (activeView !== 'map') {
      setActiveView('map');
    }
    // Close project detail if open
    setSelectedProject(null);
    setShowNotifications(true);
    setIsSidebarOpen(false);
  };

  const handleOpenGlobalMap = () => {
    setActiveView('global-map');
    setSelectedProject(null);
    setShowNotifications(false);
    setIsSidebarOpen(false);
  };

  const handleOpenExecutive = () => {
    setActiveView('executive');
    setSelectedProject(null);
    setShowNotifications(false);
    setIsSidebarOpen(false);
  };

  const handleOpenMap = () => {
    setActiveView('map');
    setSelectedProject(null);
    setShowNotifications(false);
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex overflow-hidden selection:bg-cyan-500 selection:text-white">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[550] md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <nav className={`
        fixed md:static inset-y-0 left-0 z-[600] w-20 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-6 transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
      `}>
        <div className="mb-8 flex flex-col items-center gap-4">
            <div className="w-10 h-10 bg-cyan-500 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/30">
                <span className="font-bold text-slate-900 text-xl font-mono">H</span>
            </div>
            {/* Close button for mobile inside nav */}
            <button 
              className="md:hidden text-slate-500 hover:text-white transition-colors"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X size={20} />
            </button>
        </div>
        
        <div className="flex-1 flex flex-col gap-6 w-full px-2">
            <button 
                onClick={handleOpenGlobalMap}
                className={`p-3 rounded-xl transition-all flex justify-center group relative ${activeView === 'global-map' ? 'bg-slate-800 text-cyan-400 shadow-inner' : 'text-slate-500 hover:text-cyan-400 hover:bg-slate-800/50'}`}
            >
                <Globe size={24} />
                 <span className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-slate-700 z-50">Mapa Global</span>
            </button>

            <button 
                onClick={handleOpenExecutive}
                className={`p-3 rounded-xl transition-all flex justify-center group relative ${activeView === 'executive' ? 'bg-slate-800 text-cyan-400 shadow-inner' : 'text-slate-500 hover:text-cyan-400 hover:bg-slate-800/50'}`}
            >
                <LayoutDashboard size={24} />
                <span className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-slate-700 z-50">Panel Ejecutivo</span>
            </button>

            <button 
                onClick={handleOpenMap}
                className={`p-3 rounded-xl transition-all flex justify-center group relative ${activeView === 'map' && !selectedProject && !showNotifications ? 'bg-slate-800 text-cyan-400 shadow-inner' : 'text-slate-500 hover:text-cyan-400 hover:bg-slate-800/50'}`}
            >
                <Map size={24} />
                <span className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-slate-700 z-50">Mapa Interactivo</span>
            </button>

            <button 
                onClick={handleOpenNotifications}
                className={`p-3 rounded-xl transition-all flex justify-center group relative ${showNotifications ? 'bg-slate-800 text-cyan-400 shadow-inner' : 'text-slate-500 hover:text-cyan-400 hover:bg-slate-800/50'}`}
            >
                <Bell size={24} />
                <span className="absolute top-2 right-4 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                 <span className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-slate-700 z-50">Notificaciones</span>
            </button>
        </div>

        <button className="p-3 rounded-xl text-slate-500 hover:text-white hover:bg-slate-800/50 transition-all">
            <Settings size={24} />
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative h-screen overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex items-center justify-between px-6 z-10 shrink-0">
            <div className="flex items-center gap-3">
                <button className="md:hidden text-slate-400 hover:text-white transition-colors" onClick={() => setIsSidebarOpen(true)}>
                    <Menu />
                </button>
                <div>
                    <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                        HIDROS <span className="hidden md:inline-block text-xs font-normal text-cyan-500 px-2 py-0.5 border border-cyan-500/30 rounded bg-cyan-900/20 uppercase tracking-widest">System Online</span>
                    </h1>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] hidden sm:block">Herramienta Integral de Recursos, Obras y Seguimiento</p>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                    <p className="text-xs text-slate-400 font-mono">CDMX, MÉXICO</p>
                    <p className="text-xs text-cyan-400 font-bold font-mono">{new Date().toLocaleDateString()}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 border border-white/20 shadow-lg"></div>
            </div>
        </header>

        {/* Dynamic Content Area */}
        <div className="flex-1 p-4 md:p-6 overflow-hidden relative">
            
            {activeView === 'executive' && (
                <div className="h-full animate-in fade-in zoom-in-95 duration-300">
                    <ExecutivePanel 
                        projects={MOCK_PROJECTS} 
                        stats={INITIAL_STATS} 
                        onProjectClick={handleProjectSelect}
                        onNavigateToGlobalMap={handleFilterByRegion}
                    />
                </div>
            )}

            {activeView === 'global-map' && (
                <div className="absolute inset-0 animate-in fade-in duration-300">
                    <GlobalMapView 
                        projects={MOCK_PROJECTS}
                        onNavigateToProject={handleProjectSelect}
                        initialRegionFilter={initialGlobalRegion}
                    />
                </div>
            )}

            {activeView === 'map' && (
                <div className="flex flex-col md:flex-row gap-6 h-full animate-in fade-in duration-300">
                    {/* Left/Center: Map */}
                    <div className="flex-1 flex flex-col h-full min-h-[400px]">
                        <StatsBar stats={INITIAL_STATS} />
                        <div className="flex-1 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl relative z-0">
                            <ProjectMap 
                                projects={MOCK_PROJECTS} 
                                onProjectSelect={handleProjectSelect}
                                selectedProjectId={selectedProject?.id}
                                onNavigateToGlobalMap={handleOpenGlobalMap}
                                onOpenNotifications={handleOpenNotifications}
                            />
                        </div>
                    </div>

                    {/* Right: Info Panel / Notifications */}
                    <div className={`
                        fixed md:static inset-y-0 right-0 w-full md:w-[400px] z-[500] transform transition-transform duration-300 ease-in-out bg-slate-900/95 md:bg-transparent
                        ${(selectedProject || showNotifications) ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
                    `}>
                        {showNotifications ? (
                            <div className="h-full">
                                <NotificationsPanel 
                                    projects={MOCK_PROJECTS}
                                    onClose={() => setShowNotifications(false)}
                                    onSelectProject={handleProjectSelect}
                                />
                            </div>
                        ) : (
                            <InfoPanel 
                                selectedProject={selectedProject} 
                                onClose={() => setSelectedProject(null)} 
                                allProjects={MOCK_PROJECTS}
                                stats={INITIAL_STATS}
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
      </main>
    </div>
  );
};

export default App;
