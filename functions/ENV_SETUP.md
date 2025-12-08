# Environment Variables Setup

## Adzuna API Credentials

Your Adzuna API credentials have been configured:
- **App ID**: `5997413a`
- **App Key**: `f6eb4178ca5fe9479347f9f650d25e90`

## Local Development Setup

1. Create a `.env` file in the `functions/` directory with the following content:

```env
ADZUNA_APP_ID=5997413a
ADZUNA_APP_KEY=f6eb4178ca5fe9479347f9f650d25e90

# Also add your Gemini API key if you have it
GEMINI_API_KEY=your_gemini_key_here
# OR
API_KEY=your_gemini_key_here
```

2. The `.env` file is already in `.gitignore` so it won't be committed to git.

3. When you run `npm run serve` or use Firebase emulators, the `.env` file will be automatically loaded.

## Production Deployment (Firebase)

For production, you need to set environment variables using Firebase CLI:

```bash
# Set Adzuna credentials
firebase functions:secrets:set ADZUNA_APP_ID
firebase functions:secrets:set ADZUNA_APP_KEY

# Set Gemini API key
firebase functions:secrets:set GEMINI_API_KEY
# OR
firebase functions:secrets:set API_KEY
```

When prompted, enter:
- For `ADZUNA_APP_ID`: `5997413a`
- For `ADZUNA_APP_KEY`: `f6eb4178ca5fe9479347f9f650d25e90`
- For `GEMINI_API_KEY` or `API_KEY`: Your Gemini API key

Alternatively, you can set them in one command:
```bash
firebase functions:secrets:set ADZUNA_APP_ID ADZUNA_APP_KEY GEMINI_API_KEY
```

## Verify Setup

After setting up, test by running:
```bash
npm run serve
```

Check the console logs - you should see:
```
[Job Search] Adzuna API keys found, attempting to fetch jobs...
```

If you see errors about missing API keys, verify your `.env` file (local) or Firebase secrets (production).

## Security Notes

- Never commit `.env` files to git
- Never share your API keys publicly
- The `.env` file is already in `.gitignore`
- For production, use Firebase secrets (encrypted storage)

