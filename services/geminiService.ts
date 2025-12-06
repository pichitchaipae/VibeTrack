import { GoogleGenAI, Type } from "@google/genai";
import { HackathonIdea } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash"; // Using Flash for speed/efficiency in helper tools

export const generateHackathonIdeas = async (domain: string): Promise<HackathonIdea[]> => {
  const prompt = `
    You are an expert hackathon consultant for the "Vibe Coding with Gemini 3 Pro" competition.
    
    The user is interested in the domain: "${domain}".
    
    Generate 3 distinct, high-impact application ideas that specifically leverage:
    1. Gemini 3 Pro's Advanced Reasoning.
    2. Native Multimodality (Audio, Video, Image input/output).
    3. Solving real-world problems (Science, Education, Health, Accessibility).

    The output must be a valid JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              technicalAngle: { type: Type.STRING, description: "Specifically how it uses Gemini 3 features" },
              category: { type: Type.STRING }
            },
            required: ["title", "description", "technicalAngle", "category"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as HackathonIdea[];
  } catch (error) {
    console.error("Error generating ideas:", error);
    throw error;
  }
};

export const generateWriteupDraft = async (
  projectTitle: string, 
  projectDescription: string, 
  impact: string
): Promise<string> => {
  const prompt = `
    Write a Kaggle Writeup for a hackathon submission.
    
    Project Title: ${projectTitle}
    Core Functionality: ${projectDescription}
    Impact: ${impact}
    
    Constraints:
    - MAXIMUM 250 words for the project description (strict penalty if over).
    - Tone: Professional, inspiring, exciting.
    - Structure:
      1. Title & Subtitle
      2. Summary (What it is)
      3. How I built it (Mentioning Gemini 3 Pro, AI Studio, Reasoning, Multimodality)
      4. Impact (Why it matters)
    
    Return pure Markdown text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "Failed to generate writeup.";
  } catch (error) {
    console.error("Error generating writeup:", error);
    throw error;
  }
};