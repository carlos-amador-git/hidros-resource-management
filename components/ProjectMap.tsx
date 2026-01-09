
import React, { useEffect, useRef, useState } from 'react';
import * as L from 'leaflet';
import { Project, ResourceType, ProjectStatus } from '../types';
import { Settings2, Globe, Bell } from 'lucide-react';

interface ProjectMapProps {
  projects: Project[];
  onProjectSelect: (project: Project) => void;
  selectedProjectId?: string;
  onNavigateToGlobalMap?: () => void;
  onOpenNotifications?: () => void;
}

const ProjectMap: React.FC<ProjectMapProps> = ({ 
  projects, 
  onProjectSelect, 
  selectedProjectId,
  onNavigateToGlobalMap,
  onOpenNotifications
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!mapContainer.current || mapInstance.current) return;

    const map = L.map(mapContainer.current, {
      center: [19.4326, -99.1332], // CDMX coordinates
      zoom: 12, // Zoom adjusted for CDMX
      zoomControl: false, 
    });

    // Google Maps Roadmap Layer (Standard View)
    L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 20,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      attribution: '&copy; Google Maps'
    }).addTo(map);

    // Zoom control for desktop
    if (window.innerWidth >= 768) {
       L.control.zoom({ position: 'topright' }).addTo(map);
    }

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstance.current = map;

    // Force resize calculation after mount to ensure map renders correctly
    setTimeout(() => {
        map.invalidateSize();
    }, 100);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Handle Markers with CircleMarker (More robust)
  useEffect(() => {
    if (!mapInstance.current || !markersLayerRef.current) return;
    
    // Clear existing layers to prevent duplication and ensure clean state
    markersLayerRef.current.clearLayers();

    if (projects.length === 0) return;

    // Fit bounds to show all projects if not selecting one specific
    if (!selectedProjectId) {
        const bounds = L.latLngBounds(projects.map(p => [p.location.lat, p.location.lng]));
        if (bounds.isValid()) {
            mapInstance.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
        }
    }

    projects.forEach(project => {
      const isSelected = selectedProjectId === project.id;
      const color = getMarkerColor(project.type);
      
      // Use CircleMarker for robust rendering without complex HTML/CSS dependencies
      const marker = L.circleMarker([project.location.lat, project.location.lng], {
        radius: isSelected ? 12 : 8,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 1,
        className: isSelected ? 'marker-selected' : ''
      });

      // Add simple pulse effect for critical projects or selected ones via CSS class if needed
      // but keep the core rendering native SVG/Canvas

      marker.bindTooltip(project.name, {
        permanent: false,
        direction: 'top',
        offset: [0, -10],
        opacity: 0.9,
        className: 'glass-panel text-xs px-2 py-1 rounded text-white border-none'
      });

      marker.on('click', () => {
         const map = mapInstance.current;
         if (!map) return;

         onProjectSelect(project);
         marker.openTooltip();

         // FlyTo logic
         const targetZoom = window.innerWidth < 768 ? 16 : 15;
         const point = map.project([project.location.lat, project.location.lng], targetZoom);
         
         let offsetX = 0;
         let offsetY = 0;

         if (window.innerWidth < 768) {
             offsetY = window.innerHeight * 0.25; 
         } else {
             offsetX = 180;
         }
         
         const targetPoint = L.point(point.x + offsetX, point.y + offsetY);
         const targetLatLng = map.unproject(targetPoint, targetZoom);

         map.flyTo(targetLatLng, targetZoom, { 
             duration: 1.2,
             easeLinearity: 0.25
         });
      });

      if (isSelected) {
          marker.bringToFront();
          marker.openTooltip();
      }

      marker.addTo(markersLayerRef.current!);
    });
  }, [projects, selectedProjectId, onProjectSelect]);

  const getMarkerColor = (type: ResourceType) => {
    switch (type) {
        case ResourceType.POTABLE: return '#06b6d4'; // cyan-500
        case ResourceType.SEWERAGE: return '#64748b'; // slate-500
        case ResourceType.TREATMENT: return '#10b981'; // emerald-500
        case ResourceType.PLUVIAL: return '#3b82f6'; // blue-500
        case ResourceType.AGRICULTURAL: return '#f59e0b'; // amber-500
        default: return '#fff';
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-900">
      <div ref={mapContainer} className="absolute inset-0 z-0" />
      
      {/* MOBILE CONTROLS */}
      <div className="absolute top-4 right-4 z-[400] bg-slate-900/80 backdrop-blur border border-slate-700 rounded-lg px-3 py-1 text-xs text-slate-300 pointer-events-none shadow-lg">
         {projects.length} Proyectos activos
      </div>

      <div className="md:hidden absolute top-4 left-4 z-[400] flex flex-col gap-2">
        <div className="flex gap-2">
            <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="glass-panel p-2 rounded-lg text-slate-300 hover:text-white bg-slate-900/50 backdrop-blur border border-slate-700 shadow-lg"
                aria-label="Abrir menú de mapa"
            >
                <Settings2 size={24} />
            </button>
            
            {onNavigateToGlobalMap && (
                <button 
                    onClick={onNavigateToGlobalMap}
                    className="glass-panel p-2 rounded-lg text-slate-300 hover:text-white bg-slate-900/50 backdrop-blur border border-slate-700 shadow-lg"
                    aria-label="Ir al Mapa Global"
                >
                    <Globe size={24} />
                </button>
            )}

            {onOpenNotifications && (
                <button
                    onClick={onOpenNotifications}
                    className="glass-panel p-2 rounded-lg text-slate-300 hover:text-white bg-slate-900/50 backdrop-blur border border-slate-700 shadow-lg"
                >
                    <Bell size={24} />
                </button>
            )}
        </div>
      </div>

      {/* LEGEND */}
      <div className="absolute bottom-4 right-4 z-[400] md:bottom-6 md:right-6 pointer-events-none">
         <div className="glass-panel p-3 rounded-lg border border-slate-700/50 bg-slate-900/80 backdrop-blur text-xs text-slate-400 shadow-xl pointer-events-auto">
            <h4 className="font-bold mb-2 text-slate-300">Tipo de Recurso</h4>
            <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]"></span> Potable
            </div>
            <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-slate-500"></span> Drenaje
            </div>
            <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"></span> Tratamiento
            </div>
            <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span> Pluvial
            </div>
            <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]"></span> Agrícola
            </div>
         </div>
      </div>

       {/* MOBILE BOTTOM SHEET FOR SELECTED PROJECT (Visual Only, Logic in App.tsx via selectedProject) */}
       {selectedProjectId && window.innerWidth < 768 && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-[1000] p-4 bg-transparent pointer-events-none">
            {/* The actual card is rendered by InfoPanel in App.tsx structure, 
                but we ensure space is accounted for in map offset logic */}
        </div>
      )}
    </div>
  );
};

export default ProjectMap;
