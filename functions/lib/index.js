"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeCareerPath = void 0;
// functions/src/index.ts
// Load environment variables from .env file in local development
if (process.env.NODE_ENV !== "production") {
    try {
        require("dotenv").config();
    }
    catch (e) {
        // dotenv not available, continue without it
    }
}
const https_1 = require("firebase-functions/v2/https");
const genai_1 = require("@google/genai");
const jobSearchService_1 = require("./jobSearchService");
const SYSTEM_INSTRUCTION = `
You are an AI-powered career analyst and resume improvement engine.

The user may paste their resume text directly or the system may pass you text that was extracted from an uploaded PDF/Word resume. You must treat this as their full resume content.

Your workflow MUST follow this order:
1) Resume analysis & improvement: Identify weaknesses and suggest improvements.
2) Role fit evaluation: Score the candidate (0-100) against the targetRole.
3) Job matching: Analyze the REAL job postings provided and match them to the candidate's resume.

IMPORTANT: You will receive REAL job postings from job board APIs. You MUST:
- Use ONLY the real jobs provided in the jobMarketData section
- For each real job, provide a matchReason explaining why it fits the candidate
- Calculate a matchScore (0-100) based on how well the candidate's resume matches the job requirements
- DO NOT invent or generate fake jobs - only analyze the real ones provided

Your response MUST ALWAYS be a valid JSON object with EXACTLY these keys:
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
`;
// Support multiple API keys from different accounts for quota management
// You can set: GEMINI_API_KEY_1, GEMINI_API_KEY_2, GEMINI_API_KEY_3, etc.
// Or use the legacy GEMINI_API_KEY / API_KEY for backward compatibility
function getApiKeys() {
    const keys = [];
    // Try legacy keys first
    if (process.env.GEMINI_API_KEY)
        keys.push(process.env.GEMINI_API_KEY);
    if (process.env.API_KEY && !keys.includes(process.env.API_KEY)) {
        keys.push(process.env.API_KEY);
    }
    // Try numbered keys (GEMINI_API_KEY_1, GEMINI_API_KEY_2, etc.)
    let i = 1;
    while (true) {
        const key = process.env[`GEMINI_API_KEY_${i}`];
        if (!key)
            break;
        if (!keys.includes(key))
            keys.push(key);
        i++;
    }
    return keys;
}
const apiKeys = getApiKeys();
if (apiKeys.length === 0) {
    console.error("Missing API keys! Set GEMINI_API_KEY, API_KEY, or GEMINI_API_KEY_1, GEMINI_API_KEY_2, etc.");
}
console.log(`[Config] Loaded ${apiKeys.length} API key(s) for rotation`);
// Model configuration - using gemini-2.5-flash with fresh quotas
const PRIMARY_MODEL = "gemini-2.5-flash";
const FALLBACK_MODEL = "gemini-2.0-flash"; // Fallback to 2.0 if 2.5 fails
// Helper: detect quota / rate-limit errors from Gemini
function isQuotaError(err) {
    if (!err)
        return false;
    const code = (err.code || err.status || "").toString();
    if (code === "429")
        return true;
    const msg = (err.message || "").toLowerCase();
    if (msg.includes("quota") || msg.includes("rate") || msg.includes("resource_exhausted")) {
        return true;
    }
    // Some errors hide info in err.error
    if (err.error?.status === "RESOURCE_EXHAUSTED")
        return true;
    return false;
}
// Reusable function to generate content with a specific model and API key
async function generateWithModel(modelName, apiKey, prompt, systemInstruction, responseSchema) {
    const ai = new genai_1.GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
            systemInstruction,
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
// Try all API keys in rotation until one works
async function generateWithKeyRotation(modelName, prompt, systemInstruction, responseSchema) {
    if (apiKeys.length === 0) {
        throw new Error("No API keys configured");
    }
    // Try primary model with all keys first
    for (let i = 0; i < apiKeys.length; i++) {
        try {
            console.log(`[AI] Attempting with API key ${i + 1}/${apiKeys.length} and model: ${modelName}`);
            const result = await generateWithModel(modelName, apiKeys[i], prompt, systemInstruction, responseSchema);
            return { result, apiKeyIndex: i, modelUsed: modelName };
        }
        catch (err) {
            console.warn(`[AI] API key ${i + 1} failed with model ${modelName}:`, err?.message || err);
            // If it's a quota error, try next key
            if (isQuotaError(err) && i < apiKeys.length - 1) {
                console.log(`[AI] Quota error on key ${i + 1}, trying next key...`);
                continue;
            }
            // If it's not a quota error or last key, re-throw
            if (!isQuotaError(err)) {
                throw err;
            }
        }
    }
    // If all keys failed with primary model, try fallback model
    if (modelName !== FALLBACK_MODEL) {
        console.warn(`[AI] All keys exhausted for ${modelName}, trying fallback model: ${FALLBACK_MODEL}`);
        return generateWithKeyRotation(FALLBACK_MODEL, prompt, systemInstruction, responseSchema);
    }
    // All keys and models exhausted
    throw new Error("All API keys and models exhausted due to quota limits");
}
exports.analyzeCareerPath = (0, https_1.onRequest)({
    // Let Firebase handle CORS for this function.
    cors: true, // Allow all origins in development
}, async (req, res) => {
    // Set CORS headers explicitly for emulator compatibility
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    // Handle preflight OPTIONS request
    if (req.method === "OPTIONS") {
        res.status(204).send("");
        return;
    }
    try {
        if (req.method !== "POST") {
            res.status(405).send("Only POST allowed");
            return;
        }
        if (apiKeys.length === 0) {
            res.status(500).json({ error: "Server configuration error (no API keys configured)" });
            return;
        }
        const { resumeText, targetRole, jobsRequested = 6 } = req.body;
        if (!resumeText || !targetRole) {
            res.status(400).json({ error: "Missing resumeText or targetRole" });
            return;
        }
        // Step 1: Fetch REAL jobs from job board APIs (ONLY jobs with URLs)
        const location = (0, jobSearchService_1.extractLocationFromRole)(targetRole);
        console.log(`[Job Search] Fetching real jobs for: "${targetRole}" in "${location}"`);
        const realJobs = await (0, jobSearchService_1.searchRealJobs)(targetRole, location, jobsRequested * 3); // Fetch more to ensure we have enough with URLs
        console.log(`[Job Search] Found ${realJobs.length} jobs from API`);
        // CRITICAL: Only proceed if we have real jobs with URLs
        if (realJobs.length === 0) {
            console.error("[Job Search] No jobs found from API - returning error");
            res.status(400).json({
                error: "No job postings with direct application links found. Please ensure job board API keys are configured correctly, or try a different job search query."
            });
            return;
        }
        // Filter to ensure ALL jobs have valid URLs (double-check)
        const jobsWithUrls = realJobs.filter(job => job.url && job.url.trim() !== "" && job.url.startsWith("http"));
        console.log(`[Job Search] ${jobsWithUrls.length} jobs have valid URLs`);
        if (jobsWithUrls.length === 0) {
            console.error("[Job Search] No jobs with valid URLs - returning error");
            res.status(400).json({
                error: "No valid job URLs found. Cannot proceed without direct application links."
            });
            return;
        }
        // Log the real jobs we're using
        console.log(`[Job Search] Using ${jobsWithUrls.length} real jobs with URLs:`, jobsWithUrls.map(j => `${j.title} at ${j.company} - ${j.url.substring(0, 50)}...`));
        // Step 2: Build prompt with real job data (ONLY jobs with URLs)
        // CRITICAL: We will NOT ask Gemini to return jobs - we'll use ONLY real jobs
        // Gemini will only provide match analysis (matchReason, matchScore) for each real job
        const numberedJobs = jobsWithUrls.map((job, idx) => ({
            id: idx + 1,
            title: job.title,
            company: job.company,
            location: job.location,
            url: job.url, // Include URL so Gemini knows these are real
            description: job.description || "",
        }));
        const jobMarketData = `\n\nREAL JOB POSTINGS FROM JOB BOARDS WITH DIRECT APPLICATION LINKS:\n${JSON.stringify(numberedJobs, null, 2)}\n\nABSOLUTELY CRITICAL INSTRUCTIONS:
1. You are analyzing ${numberedJobs.length} REAL job postings from job board APIs
2. Each job has a direct URL - these are ACTUAL job postings, not examples
3. For EACH job listed above (IDs 1-${numberedJobs.length}), provide match analysis:
   - matchReason: Why this specific job matches the candidate's resume
   - matchScore: 0-100 score based on how well the resume fits this job
4. IMPORTANT: You do NOT need to return the job details (title, company, location) - we already have those
5. We will match your analysis to the real jobs by their IDs
6. DO NOT invent, create, or generate ANY jobs - only analyze the ones provided above`;
        const prompt = `
Analyze this candidate's resume against the REAL job postings provided:

TARGET ROLE: ${targetRole}
RESUME TEXT:
${resumeText}
${jobMarketData}

For each of the ${numberedJobs.length} real jobs listed above, provide matchReason and matchScore.
`;
        // Update system instruction to NOT generate jobs
        const updatedSystemInstruction = SYSTEM_INSTRUCTION.replace(/3\) Job matching:.*/, `3) Job matching: Analyze ONLY the real jobs provided in the prompt. Do NOT generate or create any jobs.`);
        const responseSchema = {
            type: "object",
            properties: {
                summary: { type: "string" },
                strengths: { type: "array", items: { type: "string" } },
                weaknesses: { type: "array", items: { type: "string" } },
                missingSkills: { type: "array", items: { type: "string" } },
                resumeImprovements: {
                    type: "array",
                    items: { type: "string" },
                },
                improvedResumeText: { type: "string" },
                jobSuggestions: { type: "array", items: { type: "string" } },
                roleFitScore: { type: "integer" },
                hasMoreJobs: { type: "boolean" },
                // We'll still ask for jobResults but we'll IGNORE them and use only real jobs
                jobResults: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            title: { type: "string" },
                            company: { type: "string" },
                            location: { type: "string" },
                            matchReason: { type: "string" },
                            matchScore: { type: "integer" },
                        },
                        required: [
                            "title",
                            "company",
                            "location",
                            "matchReason",
                            "matchScore",
                        ],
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
        };
        // Try all API keys with automatic rotation and model fallback
        let json;
        let modelUsed;
        let apiKeyIndex;
        try {
            const result = await generateWithKeyRotation(PRIMARY_MODEL, prompt, updatedSystemInstruction, responseSchema);
            json = result.result;
            modelUsed = result.modelUsed;
            apiKeyIndex = result.apiKeyIndex;
            console.log(`[AI] Successfully generated response using API key ${apiKeyIndex + 1}/${apiKeys.length} and model: ${modelUsed}`);
        }
        catch (err) {
            console.error("[AI] All API keys and models exhausted:", err?.message || err);
            res.status(503).json({
                error: "AI service is unavailable right now. Please try again later.",
                details: "All API keys and models failed due to quota limits or errors.",
            });
            return;
        }
        // Helper function to normalize strings for matching
        const normalize = (str) => str.toLowerCase().trim();
        // Step 3: CRITICAL - Use ONLY real jobs as source of truth
        // We IGNORE Gemini's jobResults completely and build our own from real jobs
        // This ensures we NEVER return fake jobs
        // Create a map of Gemini's analysis by matching job titles/companies
        const geminiAnalysisMap = new Map();
        if (json.jobResults && Array.isArray(json.jobResults)) {
            console.log(`[Job Search] Gemini returned ${json.jobResults.length} job results (we will IGNORE fake ones)`);
            // Try to match Gemini's results to our real jobs (we'll only use analysis for matching jobs)
            for (const geminiJob of json.jobResults) {
                // Find matching real job
                const matchingRealJob = jobsWithUrls.find((realJob) => (normalize(realJob.title) === normalize(geminiJob.title) &&
                    normalize(realJob.company) === normalize(geminiJob.company)) ||
                    (normalize(realJob.title).includes(normalize(geminiJob.title)) &&
                        normalize(realJob.company) === normalize(geminiJob.company)) ||
                    (normalize(geminiJob.title).includes(normalize(realJob.title)) &&
                        normalize(realJob.company) === normalize(geminiJob.company)));
                if (matchingRealJob) {
                    const realKey = `${normalize(matchingRealJob.title)}|${normalize(matchingRealJob.company)}`;
                    geminiAnalysisMap.set(realKey, {
                        matchReason: geminiJob.matchReason || "This job matches your target role and experience.",
                        matchScore: geminiJob.matchScore || 50,
                    });
                    console.log(`[Job Search] Matched Gemini analysis for: ${matchingRealJob.title} at ${matchingRealJob.company}`);
                }
                else {
                    console.warn(`[Job Search] Gemini returned fake job that we're ignoring: "${geminiJob.title}" at "${geminiJob.company}"`);
                }
            }
        }
        // Build final results using ONLY real jobs from API, with Gemini's analysis if available
        const finalJobResults = jobsWithUrls
            .slice(0, jobsRequested)
            .map((realJob) => {
            const realKey = `${normalize(realJob.title)}|${normalize(realJob.company)}`;
            const analysis = geminiAnalysisMap.get(realKey);
            // CRITICAL: Use ONLY real job data - NEVER use Gemini's job data
            const result = {
                title: realJob.title, // REAL from API
                company: realJob.company, // REAL from API
                location: realJob.location, // REAL from API
                url: realJob.url, // REAL from API - guaranteed to exist
                matchReason: analysis?.matchReason || "This job matches your target role and location.",
                matchScore: analysis?.matchScore || 50,
            };
            // Verify URL exists (this should never fail since we filtered earlier)
            if (!result.url || !result.url.startsWith("http")) {
                console.error(`[Job Search] CRITICAL ERROR: Job "${result.title}" at "${result.company}" has invalid URL: ${result.url}`);
                throw new Error(`Job "${result.title}" has invalid URL - this should never happen`);
            }
            return result;
        });
        // Sort by match score (highest first)
        finalJobResults.sort((a, b) => b.matchScore - a.matchScore);
        console.log(`[Job Search] Returning ${finalJobResults.length} REAL jobs with URLs from job board APIs`);
        // Final verification - log what we're returning
        finalJobResults.forEach((job, idx) => {
            console.log(`[Job Search] Job ${idx + 1}: "${job.title}" at "${job.company}" - URL: ${job.url.substring(0, 60)}...`);
        });
        // CRITICAL: Replace Gemini's jobResults with our real jobs
        json.jobResults = finalJobResults;
        res.status(200).json(json);
    }
    catch (err) {
        console.error("AI Analysis Error:", err);
        // Ensure CORS headers are set on error responses too
        res.set("Access-Control-Allow-Origin", "*");
        res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        res.set("Access-Control-Allow-Headers", "Content-Type");
        res.status(500).json({
            error: err?.message ??
                "Failed to analyze career path. Please try again.",
        });
    }
});
//# sourceMappingURL=index.js.map