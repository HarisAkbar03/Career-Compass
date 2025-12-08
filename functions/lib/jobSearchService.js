"use strict";
// functions/src/jobSearchService.ts
// Service to fetch real job postings from job board APIs
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchRealJobs = searchRealJobs;
exports.extractLocationFromRole = extractLocationFromRole;
/**
 * Fetches real job postings from JSearch API (RapidAPI)
 * Falls back to Adzuna if JSearch fails
 */
async function searchRealJobs(query, location = "US", numResults = 10) {
    const jobs = [];
    try {
        // Try JSearch API first (free tier available on RapidAPI)
        const jsearchApiKey = process.env.JSEARCH_API_KEY || process.env.RAPIDAPI_KEY;
        if (jsearchApiKey && jsearchApiKey.trim() !== "") {
            console.log("[Job Search] JSearch API key found, attempting to fetch jobs...");
            const jsearchUrl = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(query)}&location=${encodeURIComponent(location)}&page=1&num_pages=1`;
            const jsearchResponse = await fetch(jsearchUrl, {
                method: "GET",
                headers: {
                    "X-RapidAPI-Key": jsearchApiKey,
                    "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
                },
            });
            if (jsearchResponse.ok) {
                const jsearchData = await jsearchResponse.json();
                if (jsearchData.data && jsearchData.data.length > 0) {
                    for (const job of jsearchData.data.slice(0, numResults * 2)) {
                        // ONLY include jobs with valid URLs
                        const jobUrl = job.job_apply_link?.trim();
                        if (!jobUrl || jobUrl === "") {
                            continue; // Skip jobs without URLs
                        }
                        const jobLocation = [
                            job.job_city,
                            job.job_state,
                            job.job_country,
                        ]
                            .filter(Boolean)
                            .join(", ") || location;
                        jobs.push({
                            title: job.job_title || query,
                            company: job.employer_name || "Unknown",
                            location: jobLocation,
                            url: jobUrl, // Guaranteed to have a URL
                            description: job.job_description,
                        });
                    }
                    // Filter to requested number, ensuring all have URLs
                    const validJobs = jobs.filter(job => job.url && job.url.trim() !== "").slice(0, numResults);
                    if (validJobs.length > 0) {
                        console.log(`Found ${validJobs.length} jobs with URLs from JSearch API`);
                        return validJobs;
                    }
                }
            }
        }
        // Fallback: Try Adzuna API
        const adzunaAppId = process.env.ADZUNA_APP_ID;
        const adzunaAppKey = process.env.ADZUNA_APP_KEY;
        if (adzunaAppId && adzunaAppKey && adzunaAppId.trim() !== "" && adzunaAppKey.trim() !== "") {
            console.log("[Job Search] Adzuna API keys found, attempting to fetch jobs...");
            const adzunaUrl = `https://api.adzuna.com/v1/api/jobs/us/search/1?app_id=${adzunaAppId}&app_key=${adzunaAppKey}&results_per_page=${numResults}&what=${encodeURIComponent(query)}&where=${encodeURIComponent(location)}`;
            const adzunaResponse = await fetch(adzunaUrl);
            if (adzunaResponse.ok) {
                const adzunaData = await adzunaResponse.json();
                if (adzunaData.results && adzunaData.results.length > 0) {
                    for (const job of adzunaData.results.slice(0, numResults * 2)) {
                        // ONLY include jobs with valid URLs
                        const jobUrl = (job.redirect_url || job.url)?.trim();
                        if (!jobUrl || jobUrl === "") {
                            continue; // Skip jobs without URLs
                        }
                        jobs.push({
                            title: job.title || query,
                            company: job.company?.display_name || "Unknown",
                            location: job.location?.display_name || location,
                            url: jobUrl, // Guaranteed to have a URL
                            description: job.description,
                        });
                    }
                    // Filter to requested number, ensuring all have URLs
                    const validJobs = jobs.filter(job => job.url && job.url.trim() !== "").slice(0, numResults);
                    if (validJobs.length > 0) {
                        console.log(`Found ${validJobs.length} jobs with URLs from Adzuna API`);
                        return validJobs;
                    }
                }
            }
        }
        // If no API keys are configured or no jobs with URLs found, return empty array
        const hasJSearchKey = !!(process.env.JSEARCH_API_KEY || process.env.RAPIDAPI_KEY);
        const hasAdzunaKeys = !!(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY);
        if (!hasJSearchKey && !hasAdzunaKeys) {
            console.error("[Job Search] ERROR: No job board API keys configured!");
            console.error("[Job Search] Please set JSEARCH_API_KEY (or RAPIDAPI_KEY) or ADZUNA_APP_ID + ADZUNA_APP_KEY");
        }
        else {
            console.warn("[Job Search] API keys configured but no jobs with URLs found for this query.");
        }
        return [];
    }
    catch (error) {
        console.error("Error fetching jobs from job board APIs:", error.message);
        return [];
    }
}
/**
 * Extracts location from target role or uses default
 */
function extractLocationFromRole(targetRole) {
    // Try to extract location from role (e.g., "Software Engineer in New York")
    const locationMatch = targetRole.match(/(?:in|at|near)\s+([A-Z][a-zA-Z\s,]+)/i);
    if (locationMatch) {
        return locationMatch[1].trim();
    }
    return "United States"; // Default location
}
//# sourceMappingURL=jobSearchService.js.map