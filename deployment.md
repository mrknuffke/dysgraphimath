# Secure Deployment & Configuration Guide

This guide describes how to securely run and deploy your own copy of **DysgraphiMath** with your own Google Gemini API Key. DysgraphiMath is designed with a **zero-exposure architecture**—your API key is never bundled or sent to the client browser, maintaining strict credential security.

> [!WARNING]  
> **This is a DIY, Vibe-Coded Project!**  
> DysgraphiMath was created as an assistive technology passion project. It is heavily *vibe-coded* (crafted in partnership with AI models) and is very much a Do-It-Yourself (DIY) tool. **Use it entirely at your own risk.** 
> While the codebase is fully operational and has undergone security hardening, bugs may occur, calculations might occasionally drift into alternate dimensions, and AI tutors can sometimes exhibit quirky behaviors. 


---

## 🔑 1. Obtaining a Google Gemini API Key

DysgraphiMath utilizes Google's current **Gemini Flash** model to drive its AI solver steps, handwriting cleanup OCR, and voice transcription features. 

To obtain an API key:
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Log in with a Google account.
3. Click **"Get API key"** in the top navigation.
4. Select **"Create API key"** and choose an existing Google Cloud Project or create a new one.
5. Copy your generated API key (starts with `AIzaSy...`). Keep this key secret. Never commit it to a git repository.

---

## 💻 2. Secure Local Development Setup

To run DysgraphiMath on your local machine:

### Step A: Clone the Repository
```bash
git clone https://github.com/mrknuffke/dysgraphimath.git
cd dysgraphimath
```

### Step B: Configure Environment Variables
Create a file named `.env` in the root of the project (this file is pre-configured in `.gitignore` and will never be committed to git):
```ini
GEMINI_API_KEY=your_copied_api_key_here
# Optional: pin a model. The default, gemini-flash-latest, follows Google's current Flash model.
# GEMINI_MODEL=
```

### Step C: Run the Application
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the local development server:
   ```bash
   npm run dev
   ```

### 🔒 Why Local Running is Secure
DysgraphiMath includes a custom Vite development proxy (`geminiDevProxy` inside [vite.config.js](./vite.config.js)). 

When you run `npm run dev`, Vite starts a secure local middleware handler on `/api/gemini`. 
- The client browser only calls `/api/gemini` using standard JSON payloads.
- The local Vite server captures the call, appends the `GEMINI_API_KEY` from your local `.env`, queries the Google Generative AI servers, and returns the response.
- **Result:** Your API key is 100% hidden from the browser console, network inspector, and local client-side bundles.

---

## 🚀 3. Secure Production Deployment (Vercel)

DysgraphiMath is pre-configured for seamless, single-click deployment on **Vercel** as a serverless application.

### Step A: Push to Your Private or Public GitHub Repository
1. Initialize your repository if you haven't already:
   ```bash
   git init
   git add .
   git commit -m "Configure project"
   ```
2. Create a repository on GitHub (private or public) and push your code:
   ```bash
   git remote add origin https://github.com/yourusername/your-repo.git
   git branch -M master
   git push -u origin master
   ```

### Step B: Deploy on Vercel
1. Log into your [Vercel Dashboard](https://vercel.com).
2. Click **"Add New"** > **"Project"**.
3. Import your GitHub repository.
4. Expand the **"Environment Variables"** dropdown and add:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** *[Your Google Gemini API Key]*
   - **Key:** `FAMILY_PASSCODE`
   - **Value:** *[A phrase of at least 8 letters or numbers. Three random words work well.]*

   Tick both **Production** and **Preview** for each, so test deployments work too.
5. Click **"Deploy"**.

### 🔑 The Family Passcode
The site address is public, so without a passcode anyone could use the AI on your Google account.
- The first time the AI is used on a device, the app asks for the passcode and remembers it. Capitals, spaces and punctuation don't matter.
- Until `FAMILY_PASSCODE` is set, the AI refuses everyone. The rest of the app works without it.
- Vercel only applies changed variables to new deployments. After changing one, open **Deployments**, then **Redeploy**.
- To lock out a device, change the passcode and redeploy. Every device is asked for the new one.
- As a backstop, set a spending limit on the Google project that owns the key.

### 🔒 Vercel Serverless Architecture
- When deployed on Vercel, the API requests are routed through a serverless function located in [api/gemini.js](./api/gemini.js).
- Vercel securely injects your environment variable into this function container at run time.
- The web browser client never sees the key, keeping your API budget and credentials completely safe.

### 🛡️ Content Security Policy (CSP)
DysgraphiMath enforces a strict Content Security Policy inside [vercel.json](./vercel.json) to secure users against Cross-Site Scripting (XSS) and frame injection:
- Disallows framing by foreign sites (`X-Frame-Options: DENY`).
- Whitelists only trusted domains for dynamic scripts, fonts, and styles (`self`, `*.desmos.com`).
- Disallows unsanitized content loading.
