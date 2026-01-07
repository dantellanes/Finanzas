
import { GoogleGenAI, Type } from "@google/genai";
import { FinancialState } from "../types";

// Always use the named parameter and direct process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialAdvice = async (state: FinancialState) => {
  // Use gemini-3-pro-preview for complex tasks involving advanced financial reasoning
  const model = "gemini-3-pro-preview";
  
  const prompt = `
    Como experto en finanzas personales, analiza el siguiente estado financiero y proporciona consejos accionables para mejorar la economía del hogar.
    
    INGRESOS Y GASTOS:
    ${JSON.stringify(state.transactions)}
    
    DEUDAS:
    ${JSON.stringify(state.debts)}
    
    PRESUPUESTOS:
    ${JSON.stringify(state.budgets)}
    
    Por favor, responde en un formato JSON estructurado con:
    1. Un resumen de la situación actual.
    2. Tres consejos específicos para reducir gastos o pagar deudas más rápido.
    3. Una alerta si algún presupuesto se está excediendo significativamente.
    4. Una puntuación de salud financiera de 1 a 100.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            advice: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            alerts: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            healthScore: { type: Type.NUMBER }
          },
          required: ["summary", "advice", "alerts", "healthScore"]
        }
      }
    });

    // Directly access the .text property as it is not a method
    const text = response.text;
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error("Error fetching financial advice:", error);
    return null;
  }
};
