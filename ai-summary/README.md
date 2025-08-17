# AI-Summary: Intelligent Content Analysis Platform

An intelligent content analysis platform to summarize and interact with documents, videos, audio, and web pages using Google's Gemini generative AI.

![AI-Summary Screenshot](https://storage.googleapis.com/project-screenshots/ai-summary-screenshot.png) 
*(Note: Screenshot is a representative image of the application's formal and professional user interface.)*

---

## Table of Contents

- [About The Project](#about-the-project)
- [Core Features](#core-features)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
- [Project Structure](#project-structure)
- [License](#license)

---

## About The Project

In an era of information overload, AI-Summary provides a sophisticated solution to quickly distill and understand complex content. It transforms lengthy documents, video transcripts, audio recordings, and web articles into concise, digestible summaries.

Beyond summarization, the application features a powerful, context-aware chat interface, allowing users to ask specific questions and receive answers based exclusively on the provided source material. This turns passive consumption into an active, interactive dialogue with your content.

Built with a focus on professionalism, clarity, and trust, the interface is clean, intuitive, and designed for a seamless user experience with both light and dark modes.

---

## Core Features

- **Multi-Format Analysis**: Process a wide range of content types.
  - **Documents**: Upload PDF files for full text extraction and analysis.
  - **Videos**: Analyze video content by providing one or more URLs (simulated transcript).
  - **Audio**: Summarize audio content like podcasts or lectures from URLs (simulated transcript).
  - **Web Pages**: Get the key points from any article or web page by simply providing the link (simulated content fetching).

- **Advanced AI Summarization**:
  - **Core Summary**: Generates a comprehensive summary capturing the main points and conclusions.
  - **Key Insights**: Extracts the 3-5 most critical, high-level takeaways.
  - **Content Refinement**: Dynamically rewrite summaries to be more concise, formatted as bullet points, or explained in simple terms (e.g., "for a 5-year-old").

- **Interactive Q&A Chat**:
  - **Conversational Interface**: "Talk" to your documents to find specific information.
  - **Highlight-to-Ask**: Select any text within a summary to instantly ask the AI for more details on that specific point.
  - **Context-Aware**: The AI's knowledge is strictly limited to the provided document, ensuring accurate and verifiable answers.
  - **Suggested Questions**: AI-generated prompts to help you start the conversation.

- **Deep Analysis & Visualization**:
  - **Action Items**: Automatically identify and list actionable tasks from the text.
  - **Study Questions**: Generate insightful questions to test comprehension.
  - **Interactive Word Cloud**: Visualize word frequency and click keywords to highlight them in the main text.
  - **Content Statistics**: View the word count and estimated reading time for the source material.

- **Professional User Experience**:
  - **Formal, Clean UI**: A sophisticated and minimalist design that inspires trust and focuses on clarity.
  - **Light & Dark Modes**: A polished and consistent experience in your preferred theme.
  - **Analysis History**: Automatically saves your last 10 sessions to a slide-out panel for easy access.
  - **Text-to-Speech**: Listen to generated summaries read aloud.
  - **Responsive Design**: Fully functional across desktop and mobile devices.

---

## Technology Stack

- **Frontend**: [React](https://reactjs.org/), [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **AI Integration**: [Google Gemini API](https://ai.google.dev/) via `@google/genai`
- **Client-Side PDF Processing**: [pdf.js](https://mozilla.github.io/pdf.js/)
- **Data Visualization**: [D3.js](https://d3js.org/) (for Word Cloud)

---

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A Google Gemini API Key. You can obtain one from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Installation

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/ai-summary.git
    cd ai-summary
    ```

2.  **Install NPM packages:**
    ```sh
    npm install
    ```

3.  **Set up your environment variables:**
    The application requires your Google Gemini API key to be available as an environment variable. Create a file named `.env` in the root of your project and add your API key to it.

    ```
    # .env
    API_KEY=YOUR_GEMINI_API_KEY
    ```
    *Note: This project is configured to work with a development server that automatically loads this variable. The `.env` file is included in `.gitignore` and should never be committed to source control.*

4.  **Run the development server:**
    ```sh
    npm run dev
    ```
    The application should now be running on `http://localhost:5173` (or another port if specified).

---

## Project Structure

The codebase is organized to be modular and maintainable.

```
/src
|-- /components/    # Reusable React components (Button, Modal, etc.)
|-- /services/      # API communication layer (geminiService.ts)
|-- App.tsx         # Main application component, layout, and routing
|-- index.tsx       # React entry point
|-- types.ts        # Global TypeScript type definitions
/public/            # Static assets
index.html          # Main HTML entry file with CDN links
```

---

## License

Distributed under the MIT License. See `LICENSE` for more information.
