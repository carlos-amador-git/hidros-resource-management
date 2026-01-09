
export enum ProjectStatus {
  PLANNING = 'En Planeación',
  ACTIVE = 'Activo',
  CRITICAL = 'Crítico',
  COMPLETED = 'Completado'
}

export enum ResourceType {
  POTABLE = 'Agua Potable',
  SEWERAGE = 'Alcantarillado y Drenaje',
  TREATMENT = 'Saneamiento y Tratamiento',
  PLUVIAL = 'Gestión Pluvial',
  AGRICULTURAL = 'Hidráulica Agrícola'
}

export interface GeoLocation {
  lat: number;
  lng: number;
  region: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  date: string;
  status: 'completed' | 'pending';
}

export interface ProjectFinancials {
  month: string;
  programmed: number; // Millions
  executed: number; // Millions
}

export interface Project {
  id: string;
  name: string;
  type: ResourceType;
  status: ProjectStatus;
  budget: number; // In millions MXN
  progress: number; // 0-100
  location: GeoLocation;
  description: string;
  alerts?: string[];
  lastUpdated: string;
  timeline?: ProjectMilestone[];
  endDate?: string;
  financials?: ProjectFinancials[];
  imageUrl?: string; // New field for project image
}

export interface SystemStats {
  activeProjects: number;
  totalInvestment: number; // In millions
  criticalAlerts: number;
  efficiencyScore: number;
  infraTotal?: number; // Added for mock consistency
}
