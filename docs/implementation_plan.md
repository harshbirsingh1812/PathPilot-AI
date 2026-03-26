# PathPilot AI Backend Architecture Plan

The goal is to build a robust agentic backend for PathPilot AI using Next.js 14+ App Router, integrating OpenAI for roadmap generation, a Scout Agent for fetching resources, and a persistent memory layer.

## User Review Required
Please review the architecture and dependencies proposed below. 

> [!IMPORTANT]  
> 1. **Database Selection**: The prompt mentions "Firebase/PostgreSQL" and "Firebase/Supabase". I am proposing **Supabase (built on PostgreSQL)** for the memory layer as it is excellent for complex structured JSON validation and relational data, but please let me know if you strongly prefer Firebase.
> 2. **AI Model**: Please confirm we will be using `gpt-4o` (or similar) as the reasoning model for the Chain-of-Thought layer.
> 3. **Approval**: Do you approve of this implementation plan so I can proceed to execution?

## Proposed Architecture and Folder Structure

The repository is currently empty. We will initialize an entirely new Next.js 14 setup and build out the backend logic.

### Missing Dependencies
We need to initialize a Next.js project and install the following:
- `next`, `react`, `react-dom`
- `tailwindcss`, `postcss`, `autoprefixer` (styling)
- `openai` (for GPT model integration)
- `@supabase/supabase-js` (for persistent memory)
- `zod` (for strict JSON structure validation)

### Folder Structure
We will prioritize security and modularity. Secrets will never be hardcoded.

#### [NEW] .env.local
Secure file for API keys (e.g., `OPENAI_API_KEY`, `SUPABASE_URL`).
#### [NEW] .gitignore
Ensures `.env.local` and node modules are never committed.
#### [NEW] src/app/api/generate-roadmap/route.ts
The core API route that accepts `{goal, current_skills, timeline}` and returns the generated learning roadmap JSON.
#### [NEW] src/lib/ai/prompt.ts
Contains the Chain-of-Thought system prompt ensuring the exact requested JSON format.
#### [NEW] src/lib/ai/agent.ts
Handles GPT integration and retry logic (self-healing if the JSON is invalid or the API times out).
#### [NEW] src/lib/ai/scout.ts
Contains "Scout Agent" functionality to fetch real-time YouTube and LeetCode links.
#### [NEW] src/lib/db/client.ts
Supabase client for the persistent Memory layer to store user roadmaps.
#### [NEW] src/types/roadmap.ts
Typescript interfaces and Zod schemas for validation.

## Verification Plan

### Automated Tests
I will construct a mocked POST request inside a local testing script (`scripts/test_api.ts`) pointing to `http://localhost:3000/api/generate-roadmap` and verify that:
1. The JSON structure strictly conforms to the requirement (contains `title`, `difficulty`, and `steps` with `week`, `topic`, `resources_needed`).
2. Error handling gracefully recovers (e.g., handling simulated invalid LLM responses with the self-healing retry logic).

### Browser Verification
Once the Next.js server is running via `npm run dev` and the API route is functional:
- I will use the internal Browser Sub-Agent to test the endpoint visually or via browser console fetch script.
- The successful JSON output will be displayed as proof of work.
