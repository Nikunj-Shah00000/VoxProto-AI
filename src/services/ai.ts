import { GoogleGenAI } from "@google/genai";
import { GeneratedPrototype } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `
You are an expert full-stack developer and UI/UX designer. 
Your task is to take a transcribed voice request and build a high-quality "Prototype" code snippet.
The prototype should be a SINGLE React component (using Tailwind CSS for styling) that demonstrates the requested feature.

IMPORTANT:
- Return ONLY a JSON object.
- The JSON object should have: "title", "description", "code", and "explanation".
- The "code" should be a complete, self-contained React component string that can be rendered. 
- Use ONLY standard React (no external libraries unless you mock them carefully).
- Use Lucide icons (assume they are available as 'lucide-react').
- Focus on interactivity and polish.

Example Output Format:
{
  "title": "Project Name",
  "description": "Short summary",
  "code": "export default function Prototype() { return <div className='bg-blue-500'>Hello</div>; }",
  "explanation": "Markdown text explaining how it works"
}
`;

export async function generatePrototype(transcript: string): Promise<GeneratedPrototype> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: transcript,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    
    return {
      id: Math.random().toString(36).substring(7),
      title: result.title || "New Prototype",
      description: result.description || "Generated from voice",
      code: result.code || "export default function Default() { return <div>Error generating code.</div>; }",
      explanation: result.explanation || "No explanation provided.",
      createdAt: Date.now(),
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Failed to generate prototype. Please try again.");
  }
}
