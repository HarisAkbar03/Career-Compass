"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeCareerPath = analyzeCareerPath;
const generative_ai_1 = require("@google/generative-ai");
const SYSTEM_INSTRUCTION = `...your big prompt here...`;
async function analyzeCareerPath(resumeText, targetRole, jobsRequested = 6) {
    const apiKey = process.env.API_KEY;
    if (!apiKey)
        throw new Error("Missing Gemini API key");
    const genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
            type: generative_ai_1.Type.OBJECT,
            properties: {
                summary: { type: generative_ai_1.Type.STRING },
                strengths: { type: generative_ai_1.Type.ARRAY, items: { type: generative_ai_1.Type.STRING } },
                weaknesses: { type: generative_ai_1.Type.ARRAY, items: { type: generative_ai_1.Type.STRING } },
                missingSkills: { type: generative_ai_1.Type.ARRAY, items: { type: generative_ai_1.Type.STRING } },
                resumeImprovements: { type: generative_ai_1.Type.ARRAY, items: { type: generative_ai_1.Type.STRING } },
                improvedResumeText: { type: generative_ai_1.Type.STRING },
                jobSuggestions: { type: generative_ai_1.Type.ARRAY, items: { type: generative_ai_1.Type.STRING } },
                roleFitScore: { type: generative_ai_1.Type.INTEGER },
                hasMoreJobs: { type: generative_ai_1.Type.BOOLEAN },
                jobResults: {
                    type: generative_ai_1.Type.ARRAY,
                    items: {
                        type: generative_ai_1.Type.OBJECT,
                        properties: {
                            title: { type: generative_ai_1.Type.STRING },
                            company: { type: generative_ai_1.Type.STRING },
                            location: { type: generative_ai_1.Type.STRING },
                            matchReason: { type: generative_ai_1.Type.STRING },
                            matchScore: { type: generative_ai_1.Type.INTEGER }
                        }
                    }
                }
            }
        }
    });
    const prompt = `
  TARGET ROLE: ${targetRole}
  JOBS REQUESTED: ${jobsRequested}

  RESUME:
  ${resumeText}
  `;
    const result = await model.generateContent(prompt);
    return JSON.parse(result.response.text());
}
//# sourceMappingURL=geminiService.js.map