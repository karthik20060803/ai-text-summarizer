# Summari — AI Text Summarizer

A polished Flask web application that uses **Google Gemini AI** to summarize any text into Short, Medium, or Detailed summaries. Built as a full-stack resume project.

![Python](https://img.shields.io/badge/Python-3.9%2B-blue)
![Flask](https://img.shields.io/badge/Flask-3.0-lightgrey)
![Gemini](https://img.shields.io/badge/Gemini-1.5--flash-orange)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-purple)

---

## Features

- **Three summary lengths** — Short (2-3 sentences), Medium (1 paragraph), Detailed (multi-paragraph)
- **Live word count** on the input textarea
- **Word reduction stats** showing how much shorter the summary is
- **Copy to clipboard** button with visual feedback
- **Loading spinner** during API calls
- **Error handling** for empty input, short text, invalid API keys, and network failures
- **Keyboard shortcut** — `Ctrl+Enter` (or `Cmd+Enter`) to trigger summarization
- **Responsive layout** — works on desktop and mobile

---

## Project Structure

```
project/
├── app.py              # Flask backend & Gemini API integration
├── requirements.txt    # Python dependencies
├── .env.example        # Environment variable template
├── README.md           # This file
├── static/
│   ├── style.css       # Custom styles (editorial aesthetic)
│   └── script.js       # Frontend interactivity
└── templates/
    └── index.html      # Main UI template (Bootstrap 5)
```

---

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-username/summari.git
cd summari
```

### 2. Create a virtual environment

```bash
python -m venv venv

# Activate on macOS/Linux:
source venv/bin/activate

# Activate on Windows:
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure your Gemini API key

Get a free API key from: https://aistudio.google.com/app/apikey

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder:

```env
GEMINI_API_KEY=your_actual_api_key_here
```

### 5. Run the application

```bash
python app.py
```

Open your browser and go to: **http://localhost:5000**

---

## Deploying to Render (Free Tier)

[Render](https://render.com) is an easy platform to deploy Flask apps for free.

### Steps

1. **Push your project to GitHub** (make sure `.env` is in `.gitignore`).

2. **Create a `render.yaml`** in your project root (optional but recommended):

   ```yaml
   services:
     - type: web
       name: summari
       env: python
       buildCommand: pip install -r requirements.txt
       startCommand: gunicorn app:app
       envVars:
         - key: GEMINI_API_KEY
           sync: false   # You'll enter this in the Render dashboard
   ```

3. **Sign up at** https://render.com and click **New → Web Service**.

4. **Connect your GitHub repo** and select the branch to deploy.

5. **Configure the service:**
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app`
   - **Environment:** Python 3

6. **Add the environment variable:**
   - Go to **Environment** tab → Add `GEMINI_API_KEY` with your key value.

7. Click **Create Web Service** — Render will build and deploy automatically.

Your app will be live at `https://your-app-name.onrender.com`.

> **Note:** Free Render services spin down after 15 minutes of inactivity. The first request after idle may take ~30 seconds to cold-start.

---

## Environment Variables

| Variable       | Description                    | Required |
|----------------|--------------------------------|----------|
| `GEMINI_API_KEY` | Your Google Gemini API key   | ✅ Yes   |

---

## Tech Stack

| Layer     | Technology                    |
|-----------|-------------------------------|
| Backend   | Python 3.9+, Flask 3.0        |
| AI        | Google Gemini 1.5 Flash       |
| Frontend  | Bootstrap 5.3, Vanilla JS     |
| Fonts     | Playfair Display, DM Sans     |
| Deploy    | Gunicorn + Render             |

---

## License

MIT — feel free to use this project as a portfolio piece or starting point.
