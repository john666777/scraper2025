import { GoogleGenAI, Type } from "@google/genai";
import { Schema, Table } from '../types';

export const generateSchemaFromPrompt = async (prompt: string): Promise<Schema> => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("API Key missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `
    You are a database architect. Your goal is to generate a valid SQL schema structure and mock data based on the user's natural language description.
    You must return a JSON object that matches the provided schema strictly.
    Include at least 3-5 rows of realistic mock data for each table.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tables: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  rowCount: { type: Type.INTEGER },
                  columns: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        type: { type: Type.STRING, description: "SQL type like VARCHAR(255), INT, etc." },
                        isPrimaryKey: { type: Type.BOOLEAN },
                        isNullable: { type: Type.BOOLEAN },
                        default: { type: Type.STRING }
                      },
                      required: ["name", "type"]
                    }
                  },
                  data: {
                    type: Type.ARRAY,
                    items: { type: Type.OBJECT },
                    description: "Array of objects representing rows. Keys must match column names."
                  }
                },
                required: ["name", "columns", "data"]
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const parsed = JSON.parse(text);
    return parsed as Schema;

  } catch (error: any) {
    console.error("Gemini API Error", error);
    throw new Error("Failed to generate schema: " + (error.message || "Unknown error"));
  }
};