import type { CareerAnalysisResponse } from "../types";

const API_URL =
  import.meta.env.VITE_FUNCTIONS_URL ||
  "http://localhost:5001/career-insight-engine/us-central1/analyzeCareerPath";

export async function analyzeCareerPath(
  resumeText: string,
  targetRole: string,
  jobsRequested: number = 6
): Promise<CareerAnalysisResponse> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      resumeText,
      targetRole,
      jobsRequested,
    }),
  });

  if (!response.ok) {
    console.error("Backend Error:", await response.text());
    throw new Error("AI service request failed.");
  }

  return (await response.json()) as CareerAnalysisResponse;
}
