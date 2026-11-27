# NOVA AI

**NOVA AI** is a responsive, ChatGPT-style AI chat application built with Node.js, Express, and the OpenAI Responses API.

## Features

- Responsive desktop and mobile chat interface
- Conversation history saved in the browser
- New chat and conversation switching
- Suggested prompts to get started
- API key kept on the server (never exposed to browser JavaScript)
- Configurable OpenAI model

## Requirements

- Node.js 20+
- An OpenAI API key with API billing enabled

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set environment variables:

   ```bash
   OPENAI_API_KEY=your_api_key
   OPENAI_MODEL=gpt-5.5
   ```

3. Start the server:

   ```bash
   npm start
   ```

4. Open http://localhost:3000

## Deploy on Render

Create a **Web Service** connected to this repository.

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`

Add these environment variables in Render:

- `OPENAI_API_KEY` — your secret API key
- `OPENAI_MODEL` — optional; defaults to `gpt-5.5`

Do not commit your API key or put it in frontend files.

## Notes

The first version focuses on reliable text chat. Conversation history is stored in the current browser's local storage; it is not yet synced between devices or accounts.
