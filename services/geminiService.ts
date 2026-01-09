import { GoogleGenAI } from "@google/genai";
import { Project, SystemStats } from '../types';

const getAiClient = () => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY is not defined in the environment.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateProjectReport = async (project: Project): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Sistema de IA no disponible. Verifique la clave API.";

  try {
    const prompt = `
      Actúa como HIDROS, el sistema de inteligencia artificial para gestión de obras públicas.
      Genera un reporte ejecutivo breve y técnico sobre el siguiente proyecto.
      
      IMPORTANTE: Usa formato Markdown para tu respuesta.
      - Usa títulos con h3 (###) para secciones.
      - Usa negritas (**texto**) para datos clave.
      - Usa listas (-) para puntos importantes.
      
      Datos del Proyecto:
      Nombre: ${project.name}
      Tipo: ${project.type}
      Estatus: ${project.status}
      Avance: ${project.progress}%
      Presupuesto: ${project.budget} Millones MXN
      Región: ${project.location.region}
      Descripción: ${project.description}
      Alertas: ${project.alerts ? project.alerts.join(', ') : 'Ninguna'}

      El reporte debe incluir una recomendación estratégica basada en el estado actual.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No se pudo generar el reporte.";
  } catch (error) {
    console.error("Error generating report:", error);
    return "Error al conectar con el módulo de inteligencia.";
  }
};

export const askHidrosAssistant = async (
  query: string, 
  projects: Project[], 
  stats: SystemStats
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Sistema de IA no disponible. Verifique la clave API.";

  try {
    const context = `
      Eres HIDROS (Herramienta Integral De Recursos, Obras y Seguimiento), un asistente avanzado de gestión urbana.
      
      Datos del Sistema Actual:
      - Proyectos Activos: ${stats.activeProjects}
      - Inversión Total: $${stats.totalInvestment}M
      - Alertas Críticas: ${stats.criticalAlerts}
      
      Lista de Proyectos Clave actuales:
      ${projects.map(p => `- [${p.status}] ${p.name} (${p.location.region}): ${p.progress}% avance.`).join('\n')}
      
      Responde a la siguiente consulta del usuario de manera profesional, técnica y concisa.
      Usa formato Markdown para estructurar tu respuesta (negritas, listas, etc).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Contexto: ${context}\n\nConsulta Usuario: ${query}`,
    });

    return response.text || "Sin respuesta del sistema.";
  } catch (error) {
    console.error("Error asking assistant:", error);
    return "Error en la comunicación con el núcleo de IA.";
  }
};