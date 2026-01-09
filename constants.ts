
import { Project, ProjectStatus, ResourceType, SystemStats } from './types';

export const INITIAL_STATS: SystemStats = {
  activeProjects: 49,
  totalInvestment: 3262.5, // MXN Millions (Adjusted for CDMX scale)
  criticalAlerts: 8,
  efficiencyScore: 72,
  infraTotal: 15780
};

export const MOCK_PROJECTS: Project[] = [
  // IZTAPALAPA (Water issues focus)
  {
    id: 'P-001',
    name: 'Rehabilitación Sistema de Bombeo Cerro de la Estrella',
    type: ResourceType.POTABLE,
    status: ProjectStatus.ACTIVE,
    budget: 85.5,
    progress: 65,
    location: { lat: 19.3450, lng: -99.0750, region: 'Iztapalapa' },
    description: 'Sustitución de bombas de alta presión y modernización del tablero de control para mejorar el suministro en la zona oriente.',
    lastUpdated: '2024-03-10',
    endDate: '2024-12-15',
    imageUrl: 'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?auto=format&fit=crop&w=800&q=80',
    financials: [
      { month: 'Ene', programmed: 10, executed: 10 },
      { month: 'Feb', programmed: 15, executed: 12 },
      { month: 'Mar', programmed: 20, executed: 18 },
    ],
    timeline: [
      { id: 'm1', title: 'Diagnóstico', date: 'Ene 2023', status: 'completed' },
      { id: 'm2', title: 'Licitación', date: 'Jun 2023', status: 'completed' },
      { id: 'm3', title: 'Inicio Obra', date: 'Sep 2023', status: 'completed' },
      { id: 'm4', title: 'Avance 50%', date: 'Feb 2024', status: 'completed' },
      { id: 'm5', title: 'Pruebas', date: 'Ago 2024', status: 'pending' }
    ]
  },
  {
    id: 'P-002',
    name: 'Planta Potabilizadora Santa Catarina',
    type: ResourceType.POTABLE,
    status: ProjectStatus.CRITICAL,
    budget: 120.0,
    progress: 30,
    location: { lat: 19.3200, lng: -99.0400, region: 'Iztapalapa' },
    description: 'Nueva planta para tratar agua de pozos profundos con altos contenidos minerales.',
    alerts: ['Retraso en entrega de filtros especializados', 'Bloqueo vecinal intermitente'],
    lastUpdated: '2024-03-12',
    endDate: '2025-06-30',
    imageUrl: 'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&w=800&q=80'
  },

  // COYOACÁN
  {
    id: 'P-003',
    name: 'Pozo Profundo "Estadio Azteca"',
    type: ResourceType.POTABLE,
    status: ProjectStatus.COMPLETED,
    budget: 18.0,
    progress: 100,
    location: { lat: 19.3029, lng: -99.1505, region: 'Coyoacán' },
    description: 'Perforación a 400m para reforzar el sistema de la colonia Santa Úrsula.',
    lastUpdated: '2024-02-15',
    imageUrl: 'https://images.unsplash.com/photo-1583306346237-79774a350444?auto=format&fit=crop&w=800&q=80',
    timeline: [
        { id: 'm1', title: 'Perforación', date: 'Mar 2023', status: 'completed' },
        { id: 'm2', title: 'Aforo', date: 'Dic 2023', status: 'completed' },
        { id: 'm3', title: 'Conexión', date: 'Ene 2024', status: 'completed' }
    ]
  },
  {
    id: 'P-004',
    name: 'Jardín Infiltrante Viveros',
    type: ResourceType.PLUVIAL,
    status: ProjectStatus.ACTIVE,
    budget: 12.5,
    progress: 88,
    location: { lat: 19.3535, lng: -99.1750, region: 'Coyoacán' },
    description: 'Sistema de captación pluvial e infiltración al acuífero en zona de viveros.',
    lastUpdated: '2024-03-11',
    imageUrl: 'https://images.unsplash.com/photo-1558905545-04de42421990?auto=format&fit=crop&w=800&q=80'
  },

  // XOCHIMILCO
  {
    id: 'P-005',
    name: 'Saneamiento de Canales Turísticos',
    type: ResourceType.TREATMENT,
    status: ProjectStatus.ACTIVE,
    budget: 45.0,
    progress: 45,
    location: { lat: 19.2550, lng: -99.1100, region: 'Xochimilco' },
    description: 'Limpieza mecánica y oxigenación de canales principales de Nativitas.',
    lastUpdated: '2024-03-09',
    endDate: '2024-11-20',
    imageUrl: 'https://images.unsplash.com/photo-1564593790513-39d67188734e?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'P-006',
    name: 'Planta de Tratamiento San Luis Tlaxialtemalco',
    type: ResourceType.TREATMENT,
    status: ProjectStatus.PLANNING,
    budget: 150.0,
    progress: 10,
    location: { lat: 19.2480, lng: -99.0350, region: 'Xochimilco' },
    description: 'Rehabilitación integral para uso agrícola en zona chinampera.',
    lastUpdated: '2024-03-01',
    alerts: [],
    imageUrl: 'https://images.unsplash.com/photo-1595278069441-2cf29f540565?auto=format&fit=crop&w=800&q=80',
    financials: [
      { month: 'Ene', programmed: 5, executed: 5 },
      { month: 'Feb', programmed: 10, executed: 2 }
    ]
  },

  // MIGUEL HIDALGO
  {
    id: 'P-007',
    name: 'Sustitución Red Polanco-Reforma',
    type: ResourceType.POTABLE,
    status: ProjectStatus.ACTIVE,
    budget: 210.0,
    progress: 78,
    location: { lat: 19.4350, lng: -99.1950, region: 'Miguel Hidalgo' },
    description: 'Renovación de 15km de red primaria de asbesto-cemento por polietileno de alta densidad.',
    lastUpdated: '2024-03-11',
    imageUrl: 'https://images.unsplash.com/photo-1615811361524-78849b274531?auto=format&fit=crop&w=800&q=80'
  },

  // TLALPAN
  {
    id: 'P-008',
    name: 'Tanque de Regulación "El Ajusco"',
    type: ResourceType.POTABLE,
    status: ProjectStatus.ACTIVE,
    budget: 35.0,
    progress: 55,
    location: { lat: 19.2200, lng: -99.2000, region: 'Tlalpan' },
    description: 'Construcción de tanque vidriado de 5,000 m3 para regulación nocturna.',
    lastUpdated: '2024-03-07',
    imageUrl: 'https://images.unsplash.com/photo-1542382157-194488b02da4?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'P-009',
    name: 'Reforestación Parque Nacional Fuentes Brotantes',
    type: ResourceType.PLUVIAL,
    status: ProjectStatus.COMPLETED,
    budget: 5.0,
    progress: 100,
    location: { lat: 19.2850, lng: -99.1850, region: 'Tlalpan' },
    description: 'Obras de retención de suelo y reforestación de cuenca alta.',
    lastUpdated: '2024-01-20',
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-dfd8d395ea6c?auto=format&fit=crop&w=800&q=80'
  },

  // GUSTAVO A. MADERO
  {
    id: 'P-010',
    name: 'Colector Semiprofundo Indios Verdes',
    type: ResourceType.SEWERAGE,
    status: ProjectStatus.CRITICAL,
    budget: 320.0,
    progress: 40,
    location: { lat: 19.4900, lng: -99.1200, region: 'Gustavo A. Madero' },
    description: 'Infraestructura para mitigar inundaciones en la zona norte.',
    alerts: ['Filtraciones en lumbrera 4', 'Aumento de costos por tipo de suelo'],
    lastUpdated: '2024-03-12',
    endDate: '2025-08-15',
    imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
  },

  // CUAUHTÉMOC
  {
    id: 'P-011',
    name: 'Renovación Drenaje Centro Histórico',
    type: ResourceType.SEWERAGE,
    status: ProjectStatus.ACTIVE,
    budget: 95.0,
    progress: 60,
    location: { lat: 19.4326, lng: -99.1332, region: 'Cuauhtémoc' },
    description: 'Sustitución de atarjeas en calles aledañas al Zócalo.',
    lastUpdated: '2024-03-05',
    imageUrl: 'https://images.unsplash.com/photo-1590240955931-4130005d2e2c?auto=format&fit=crop&w=800&q=80'
  },
  
  // VENUSTIANO CARRANZA
  {
    id: 'P-012',
    name: 'Planta de Bombeo Aeropuerto',
    type: ResourceType.PLUVIAL,
    status: ProjectStatus.PLANNING,
    budget: 65.0,
    progress: 5,
    location: { lat: 19.4200, lng: -99.0800, region: 'Venustiano Carranza' },
    description: 'Modernización electromecánica para prevenir encharcamientos en pistas.',
    lastUpdated: '2024-02-28',
    imageUrl: 'https://images.unsplash.com/photo-1585807572005-2e6c5220c327?auto=format&fit=crop&w=800&q=80'
  },

  // ÁLVARO OBREGÓN
  {
    id: 'P-013',
    name: 'Presa Becerra (Desazolve)',
    type: ResourceType.PLUVIAL,
    status: ProjectStatus.ACTIVE,
    budget: 18.5,
    progress: 92,
    location: { lat: 19.3850, lng: -99.2100, region: 'Álvaro Obregón' },
    description: 'Retiro de sedimentos y basura del vaso regulador.',
    lastUpdated: '2024-03-08',
    imageUrl: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?auto=format&fit=crop&w=800&q=80'
  },
  
  // IZTACALCO
  {
    id: 'P-014',
    name: 'Pozo Agrícola Oriental',
    type: ResourceType.POTABLE,
    status: ProjectStatus.CRITICAL,
    budget: 14.0,
    progress: 25,
    location: { lat: 19.4000, lng: -99.0600, region: 'Iztacalco' },
    description: 'Reposición de pozo profundo.',
    alerts: ['Falla en equipo de perforación'],
    lastUpdated: '2024-03-10',
    imageUrl: 'https://images.unsplash.com/photo-1591196428454-d83cb84a1e94?auto=format&fit=crop&w=800&q=80'
  },

  // AZCAPOTZALCO
  {
    id: 'P-015',
    name: 'Tren de Tratamiento Vallejo',
    type: ResourceType.TREATMENT,
    status: ProjectStatus.ACTIVE,
    budget: 55.0,
    progress: 34,
    location: { lat: 19.4800, lng: -99.1600, region: 'Azcapotzalco' },
    description: 'Planta de tratamiento para reuso industrial.',
    lastUpdated: '2024-03-07',
    imageUrl: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=800&q=80'
  },

  // CUAJIMALPA
  {
    id: 'P-016',
    name: 'Sistema de Captación La Venta',
    type: ResourceType.PLUVIAL,
    status: ProjectStatus.COMPLETED,
    budget: 8.0,
    progress: 100,
    location: { lat: 19.3300, lng: -99.2800, region: 'Cuajimalpa' },
    description: 'Captación en escuelas públicas.',
    lastUpdated: '2024-01-15',
    imageUrl: 'https://images.unsplash.com/photo-1516937941348-c09e55411953?auto=format&fit=crop&w=800&q=80'
  },

  // TLÁHUAC
  {
    id: 'P-017',
    name: 'Rehabilitación Canal de Riego Mixquic',
    type: ResourceType.AGRICULTURAL,
    status: ProjectStatus.ACTIVE,
    budget: 12.0,
    progress: 50,
    location: { lat: 19.2250, lng: -98.9950, region: 'Tláhuac' },
    description: 'Mejoramiento de infraestructura hidroagrícola para zona chinampera.',
    lastUpdated: '2024-03-13',
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'
  }
];
