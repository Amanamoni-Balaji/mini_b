# Agro_Guardian — Smart Farming AI

AI-powered crop recommendation and disease prediction for Indian farmers. Get personalized farming advice in your regional language.

## Features

- **Crop Recommendation**: Suggests the best crops based on region, soil, and season.
- **Disease Identification**: Analyzes crop diseases and provides treatment advice.
- **Farming Chatbot**: A dedicated AI assistant to answer all your farming questions.
- **Weather Insights**: Location-based weather forecasts.

## Tech Stack

This project is built using:
- React + Vite
- TypeScript
- Tailwind CSS
- Supabase Edge Functions

## Getting Started

1. Clone the repository
2. Install dependencies using `npm install`
3. Start the development server using `npm run dev`

### Setup Supabase Functions

You'll need a Supabase project and an OpenAI API key for the AI functionality.

1. Create a project on [Supabase](https://supabase.com/)
2. Set your `OPENAI_API_KEY` in the Supabase edge function environment secrets.
3. Deploy the edges functions if you choose to run this fully hosted.
