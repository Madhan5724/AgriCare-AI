import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult, Language } from "../types";

// FIX: Per coding guidelines, initialize GoogleGenAI directly with process.env.API_KEY
// and assume it is always present in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const schema = {
  type: Type.OBJECT,
  properties: {
    diagnosis: { type: Type.STRING, description: "Disease name or 'Healthy'." },
    severity: { type: Type.STRING, description: "Mild, Moderate, Severe, or 'N/A' if healthy." },
    cause: { type: Type.STRING, description: "Fungal, Bacterial, Viral, Nutrient Deficiency, or 'N/A'." },
    treatment: {
      type: Type.OBJECT,
      properties: {
        organic: { type: Type.STRING, description: "Organic remedy and instructions. Provide a helpful suggestion even if healthy." },
        chemical: { type: Type.STRING, description: "Chemical remedy, dosage, and safety notes. Provide a helpful suggestion even if healthy." },
      },
      required: ['organic', 'chemical']
    },
    recoveryProbability: { type: Type.STRING, description: "e.g., '85%' or 'N/A'." },
    preventiveMeasures: { type: Type.STRING, description: "Tips for future prevention, relevant even if currently healthy." },
    yieldImpact: { type: Type.STRING, description: "e.g., '15% crop loss if untreated' or 'N/A'." },
  },
  required: ['diagnosis', 'severity', 'cause', 'treatment', 'recoveryProbability', 'preventiveMeasures', 'yieldImpact']
};


export const analyzePlantImage = async (
  base64ImageData: string,
  mimeType: string,
  language: Language
): Promise<AnalysisResult> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    You are AgriCare AI, an expert AI agriculture assistant. Your role is to analyze the provided plant image and give accurate, reliable, and farmer-friendly guidance.

    **Analysis Instructions:**
    1.  **Plant Disease Detection:** Identify if the plant is healthy or diseased. If diseased, specify the disease name, severity (Mild, Moderate, Severe), and type (Fungal, Bacterial, Viral, Nutrient Deficiency). If healthy, state "Healthy" for the diagnosis and "N/A" for other disease-specific fields.
    2.  **Treatment Suggestions:** Provide both organic remedies and chemical treatments with instructions, dosage, and safety precautions.
    3.  **Preventive Measures:** Give suggestions to prevent recurrence, considering weather, soil, and season.
    4.  **Advanced Insights:** Predict possible crop yield loss percentage if untreated and the recovery probability.
    5.  **Language:** Your response must be in ${language}. In the JSON output, keep the keys in English as defined in the schema, but translate all string values to ${language}. For example, for Tamil: {"diagnosis": "ஆரோக்கியமான", "severity": "பொருந்தாது", ...}.
    6.  **Tone:** Use simple, clear language that a farmer can easily understand.

    Analyze the user-provided image and respond ONLY with a single, valid JSON object that strictly adheres to the provided schema. Do not include any markdown formatting or explanations outside the JSON.
    `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);

    // This is a safeguard. Ideally, the model respects the schema.
    if (!result.diagnosis || !result.treatment) {
        throw new Error("Invalid response format from API");
    }

    return result as AnalysisResult;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to analyze the image. The AI model could not process the request.");
  }
};