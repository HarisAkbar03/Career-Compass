// // src/services/careerService.ts
// import {
//   getFunctions,
//   httpsCallable,
//   connectFunctionsEmulator,
// } from "firebase/functions";
// import app from "../firebaseConfig";
// import type { CareerAnalysisResponse } from "../types"; // <-- your type file

// const functions = getFunctions(app);

// if (import.meta.env.DEV) {
//   connectFunctionsEmulator(functions, "localhost", 5001);
// }

// type CareerAnalysisRequest = {
//   resumeText: string;
//   targetRole: string;
//   jobsRequested?: number;
// };

// export async function analyzeCareerPathClient(
//   payload: CareerAnalysisRequest
// ): Promise<CareerAnalysisResponse> {
//   // 👇 GENERICS ARE CRITICAL HERE
//   const fn = httpsCallable<CareerAnalysisRequest, CareerAnalysisResponse>(
//     functions,
//     "analyzeCareerPath"
//   );

//   const result = await fn(payload);

//   // result.data is now typed as CareerAnalysisResponse
//   return result.data;
// }
