# Job Board API Setup

This application now fetches **real job postings** from job board APIs to ensure all job listings are legitimate and include actual application URLs.

## Supported APIs

### 1. JSearch API (Recommended - Free Tier Available)
- **Provider**: RapidAPI
- **Free Tier**: 250 requests/month
- **Coverage**: Aggregates from Indeed, LinkedIn, ZipRecruiter, and more

**Setup Steps:**
1. Sign up at [RapidAPI](https://rapidapi.com/)
2. Subscribe to [JSearch API](https://rapidapi.com/letscrape/api/jsearch)
3. Get your API key from the RapidAPI dashboard
4. Set environment variable:
   ```bash
   JSEARCH_API_KEY=your_rapidapi_key_here
   ```
   Or use:
   ```bash
   RAPIDAPI_KEY=your_rapidapi_key_here
   ```

### 2. Adzuna API (Alternative)
- **Provider**: Adzuna
- **Free Tier**: 1,000 requests/day
- **Coverage**: US, UK, and other markets

**Setup Steps:**
1. Sign up at [Adzuna API](https://developer.adzuna.com/)
2. Get your App ID and App Key
3. Set environment variables:
   ```bash
   ADZUNA_APP_ID=your_app_id
   ADZUNA_APP_KEY=your_app_key
   ```

## Firebase Functions Environment Variables

To set environment variables for Firebase Functions:

### Local Development
Create a `.env` file in the `functions/` directory:
```env
GEMINI_API_KEY=your_gemini_key
JSEARCH_API_KEY=your_jsearch_key
# OR
ADZUNA_APP_ID=your_app_id
ADZUNA_APP_KEY=your_app_key
```

### Production Deployment
Set environment variables using Firebase CLI:
```bash
firebase functions:config:set \
  gemini.api_key="your_gemini_key" \
  jsearch.api_key="your_jsearch_key"
```

Or use Firebase Console:
1. Go to Firebase Console → Functions → Configuration
2. Add environment variables

## How It Works

1. **Job Fetching**: When a user requests job analysis, the backend first fetches real job postings from the configured job board API(s)
2. **AI Matching**: The real jobs are passed to Gemini AI, which analyzes them against the user's resume
3. **URL Preservation**: Real job URLs are preserved and attached to the matched results
4. **Fallback**: If no API keys are configured, the system will still work but jobs won't have URLs (they'll be AI-generated suggestions)

## Testing

To test locally:
1. Set up your API keys in `.env`
2. Run Firebase emulators:
   ```bash
   npm run serve
   ```
3. Test the API endpoint with a POST request containing resume text and target role

## Notes

- The system tries JSearch first, then falls back to Adzuna if JSearch fails
- If no API keys are configured, jobs will still be generated but without URLs
- Job URLs point directly to the job board posting, not Google search results

