
import { GoogleGenAI, Type } from "@google/genai";
import { LocationData, AIAdvice } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export async function getAirOptimizationAdvice(location: string, data: LocationData): Promise<AIAdvice> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analiza el estado del sistema de ventilación de Daviplus para el local ${location}. 
      Datos actuales: Temperatura ${data.temperature}°C, Humedad ${data.humidity}%, CO2 ${data.co2} ppm. 
      Estado de ventiladores: ${data.fans.map(f => `${f.name}: ${f.isActive ? 'Activo al ' + f.speed + '%' : 'Inactivo'}`).join(', ')}.
      Estado de filtros: ${data.filters.map(f => `${f.name}: ${f.health}% de vida útil`).join(', ')}.`,
      config: {
        systemInstruction: "Eres un ingeniero experto en climatización de la marca Daviplus. Proporciona consejos técnicos precisos en español para optimizar la calidad del aire y la eficiencia energética.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, description: "Resumen corto del estado del aire" },
            recommendation: { type: Type.STRING, description: "Consejo detallado" },
            optimalSettings: {
              type: Type.OBJECT,
              properties: {
                fanSpeed: { type: Type.NUMBER },
                targetTemp: { type: Type.NUMBER }
              },
              required: ["fanSpeed", "targetTemp"]
            }
          },
          required: ["status", "recommendation", "optimalSettings"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      status: "Error al consultar",
      recommendation: "No se pudo obtener el análisis inteligente en este momento.",
      optimalSettings: { fanSpeed: 50, targetTemp: 22 }
    };
  }
}
