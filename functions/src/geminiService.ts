// functions/src/geminiService.ts
import { GoogleGenAI, Type } from "@google/genai";

const SYSTEM_INSTRUCTION = `
You are an AI-powered career analyst and resume improvement engine.

The user will provide:
- resumeText: the candidate’s resume content or text extracted from an uploaded document
- targetRole: the job title they want to pursue
- jobsRequested: number of job opportunities to return (e.g., 8–10)
- jobMarketSnapshot: OPTIONAL structured job listings or skills data from an external API

Follow this workflow strictly:

1) Resume Analysis & Improvement  
   - Read the resumeText carefully.  
   - Identify strengths, weaknesses, missing skills, and unclear or weak sections.  
   - Suggest concrete improvements to structure, clarity, impact, and relevance to the targetRole.  
   - Rewrite the resume realistically using only information the user provided. Do NOT invent degrees, jobs, or skills they never mentioned.

2) Role Fit Evaluation  
   - Compare the resume to typical requirements for the targetRole.  
   - Identify major missing or weak areas.  
   - Produce a roleFitScore (0–100).  
   - The scoring should be strict but fair.

3) Job Matching  
   - If jobMarketSnapshot is provided, rank real jobs and show matchReason + matchScore for each.  
   - If no real data exists, generate plausible job roles/title examples based on the resume and targetRole.  
   - Return up to jobsRequested jobResults, typically 8–10 items.  
   - Set hasMoreJobs = true if the snapshot indicates a larger dataset.

You MUST ALWAYS return a JSON object with exactly these keys:

{
  "summary": "string",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "missingSkills": ["string"],
  "resumeImprovements": ["string"],
  "improvedResumeText": "string",
  "jobSuggestions": ["string"],
  "roleFitScore": 0,
  "jobResults": [
    {
      "title": "string",
      "company": "string",
      "location": "string",
      "matchReason": "string",
      "matchScore": 0
    }
  ],
  "hasMoreJobs": false
}

Rules:
- Never invent education, certifications, or responsibilities not supported by resumeText.
- Improved resume must stay realistic, only restructured and reworded.
- All fields must always be present, even if arrays are empty.
- All numeric scores must be integers 0–100.
- The output MUST be valid JSON — no commentary, no explanations outside the JSON.
`;

// Schema for structured JSON output using @google/genai's Type enum
const responseSchema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    resumeImprovements: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    improvedResumeText: { type: Type.STRING },
    jobSuggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    roleFitScore: { type: Type.INTEGER },
    hasMoreJobs: { type: Type.BOOLEAN },
    jobResults: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          company: { type: Type.STRING },
          location: { type: Type.STRING },
          matchReason: { type: Type.STRING },
          matchScore: { type: Type.INTEGER },
        },
        required: ["title", "company", "location", "matchReason", "matchScore"],
      },
    },
  },
  required: [
    "summary",
    "strengths",
    "weaknesses",
    "missingSkills",
    "resumeImprovements",
    "improvedResumeText",
    "jobSuggestions",
    "roleFitScore",
    "hasMoreJobs",
    "jobResults",
  ],
} as const;

// Reusable client (created once per instance)
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("Missing Gemini API key (API_KEY env var).");
}
const ai = new GoogleGenAI({ apiKey: apiKey || "" });

// This is what your Cloud Function (index.ts) can call
export async function analyzeCareerPath(
  resumeText: string,
  targetRole: string,
  jobsRequested: number = 6
) {
  if (!apiKey) {
    throw new Error("Missing Gemini API key");
  }

  const prompt = `
TARGET ROLE: ${targetRole}
JOBS REQUESTED: ${jobsRequested}

RESUME TEXT:
${resumeText}
`;

  const response = await ai.models.generateContent({
    model: "gemini-1.5-flash", // Lower tier model to avoid quota issues
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini");
  }

  return JSON.parse(text);
}
