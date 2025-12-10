import { GoogleGenAI } from "@google/genai";
import { DailyLog, UserProfile } from "../types";

const apiKey = process.env.API_KEY || ''; 
// Note: In a real production app, ensure API_KEY is handled securely. 
// For this demo structure, we follow the instruction to assume it's available.

const ai = new GoogleGenAI({ apiKey });

export const generateWeeklyInsights = async (logs: DailyLog[], userProfile: UserProfile): Promise<string> => {
  if (!apiKey) return "API Key no configurada. No se pueden generar insights automáticos.";

  try {
    const prompt = `
      Actúa como un experto en integración de microdosis y bienestar. Analiza los siguientes registros de un usuario.
      
      Perfil del usuario:
      - Objetivo: ${userProfile.goal}
      - Sustancia: ${userProfile.substance}
      - Dosis base: ${userProfile.defaultDose}g
      
      Registros de la última semana (JSON):
      ${JSON.stringify(logs.map(l => ({
        date: l.date,
        status: l.status,
        dose: l.dose,
        metrics: l.metrics,
        journal: {
            insights: l.journal.insights,
            emotionalState: l.journal.emotionalState
        }
      })))}

      Por favor, proporciona un breve análisis (máximo 2 párrafos) sobre:
      1. Patrones entre dosis y estado de ánimo/ansiedad.
      2. Recomendaciones basadas en sus métricas de sueño y foco.
      
      Mantén un tono empático, profesional y enfocado en la reducción de daños y la consciencia.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No se pudo generar el análisis.";
  } catch (error) {
    console.error("Error generating insights:", error);
    return "Hubo un error al conectar con el asistente inteligente. Por favor intenta más tarde.";
  }
};

export const refineIntention = async (rawGoal: string): Promise<string> => {
    if (!apiKey) return rawGoal;

    try {
        const prompt = `
            El usuario ha ingresado el siguiente objetivo para su protocolo de microdosis: "${rawGoal}".
            
            Tu tarea es reescribir este objetivo para que sea más:
            1. Consciente y profundo.
            2. Accionable y específico.
            3. Redactado en primera persona y en positivo.
            
            Devuelve SOLO el texto mejorado, sin explicaciones adicionales.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text?.trim() || rawGoal;
    } catch (error) {
        console.error("Error refining intention:", error);
        return rawGoal;
    }
}