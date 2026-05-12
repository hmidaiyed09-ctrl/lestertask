# LesterTask - A Modern Task Management Application

Welcome to LesterTask! This is a Next.js application designed to help you organize your life, manage projects, and reach your goals with the power of AI.

## 🚀 Getting Started

To run this project on your local machine, please follow these steps.

### Prerequisites

- [Node.js](https://nodejs.org/) (version 20 or later recommended)
- [npm](https://www.npmjs.com/) or a compatible package manager

---

### 1. Install Dependencies

First, open your terminal in the project's root directory and run the following command. This will download all the necessary libraries into a `node_modules` folder.

```bash
npm install
```

---

### 2. Set Up Environment Variables

This project requires API keys from Firebase and Google AI to function correctly.

1.  Create a new file named `.env.local` in the root of your project.
2.  Copy the contents of `.env.example` into `.env.local`.
3.  Fill in the values for each variable.

#### Required Firebase Variables

You can find these values in your [Firebase Project Settings](https://console.firebase.google.com/project/_/settings/general/):

-   `NEXT_PUBLIC_FIREBASE_API_KEY`: The API key for your web app.
-   `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`: Your project's auth domain.
-   `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: Your project ID.
-   `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`: Your project's storage bucket.
-   `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`: Your messaging sender ID.
-   `NEXT_PUBLIC_FIREBASE_APP_ID`: Your web app's ID.

#### Required Firebase Admin Variables (for Server-Side API)

These are needed for secure backend operations. You can get them by generating a new private key from your Firebase project's **Service Accounts** settings.

-   `FIREBASE_CLIENT_EMAIL`: The `client_email` from your service account JSON file.
-   `FIREBASE_PRIVATE_KEY`: The `private_key` from your service account JSON file. **Important**: When you paste this key, you must replace all newline characters (`\n`) with the literal string `\\n` to make it a single line.

#### Google AI API Key

The AI features (Project Planner, Chatbot, etc.) require a Google AI API key.
- Go to [Google AI Studio](https://aistudio.google.com/app/apikey) to create a key.
- You will be prompted to enter this key in the application's UI when you first visit an AI-powered page. The app will save it to your browser's local storage.

---

### 3. Run the Development Servers

This application has two parts that need to run simultaneously in separate terminal windows.

**Terminal 1: Run the Next.js Web App**

This command starts the main application.

```bash
npm run dev
```

By default, the application will be available at [http://localhost:9002](http://localhost:9002).

**Terminal 2: Run the Genkit AI Backend**

This command starts the Genkit server, which powers all the AI features.

```bash
npm run genkit:dev
```

This also launches the Genkit Developer UI, which you can use to inspect your AI flows, available at [http://localhost:4000](http://localhost:4000).

---

You are now all set up! Open your browser to `http://localhost:9002` to see the application running.
