import { useMemo, useState } from "react";
import axios from "axios";

type HealthResponse = {
  ok: boolean;
  app: string;
  environment: string;
  version: string;
  timestamp: string;
};

const defaultApiBaseUrl =
  typeof window === "undefined"
    ? "http://127.0.0.1:8000/api"
    : `${window.location.protocol}//${window.location.hostname}:8000/api`;

const apiBaseUrl = import.meta.env.VITE_API_URL ?? defaultApiBaseUrl;

const surfaces = [
  {
    title: "React web",
    command: "npm run dev:web",
    text: "Use this for browser QA, backend smoke checks, and product messaging.",
  },
  {
    title: "Expo mobile",
    command: "npm run dev:mobile",
    text: "Use QR testing on a real phone, plus Expo web when you want a second surface.",
  },
  {
    title: "Laravel API",
    command: "npm run serve:api",
    text: "Use this as the single backend for both the web and mobile apps.",
  },
];

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const healthUrl = useMemo(() => `${apiBaseUrl}/health`, []);

  const checkApi = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get<HealthResponse>(healthUrl);
      setHealth(response.data);
    } catch (requestError) {
      if (axios.isAxiosError(requestError)) {
        setError(requestError.message);
      } else {
        setError("Unable to reach the API.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="shell">
      <section className="hero">
        <p className="eyebrow">React + React Native + Laravel</p>
        <h1>Next.js and V0 scaffolding have been removed from the web stack.</h1>
        <p className="lede">
          The project now centers on a plain React web app, an Expo mobile app,
          and a Laravel API. That makes testing cleaner across browser and phone
          without carrying framework-specific code you do not want.
        </p>
      </section>

      <section className="grid">
        {surfaces.map((surface) => (
          <article className="card" key={surface.title}>
            <p className="label">{surface.title}</p>
            <p>{surface.text}</p>
            <code>{surface.command}</code>
          </article>
        ))}
      </section>

      <section className="split">
        <article className="card accent">
          <p className="label">Shared API target</p>
          <h2>{apiBaseUrl}</h2>
          <p>
            Keep the React web app and Expo app pointed at the same Laravel base
            URL while you test features and connectivity.
          </p>
          <button className="button" onClick={checkApi} type="button">
            {loading ? "Checking..." : "Check API health"}
          </button>
          {health ? (
            <div className="status success">
              <strong>Backend connected</strong>
              <span>Environment: {health.environment}</span>
              <span>Version: {health.version}</span>
              <span>Timestamp: {health.timestamp}</span>
            </div>
          ) : null}
          {error ? (
            <div className="status error">
              <strong>Backend not reachable yet</strong>
              <span>{error}</span>
            </div>
          ) : null}
        </article>

        <article className="card">
          <p className="label">Testing checklist</p>
          <ul className="checklist">
            <li>Start Laravel and confirm <code>/api/health</code> returns JSON.</li>
            <li>Open the React app in a browser and run the health check.</li>
            <li>Run Expo, scan the QR code on your phone, and verify the same health check there.</li>
            <li>Press <code>w</code> in Expo when you want the mobile app in a browser too.</li>
          </ul>
        </article>
      </section>
    </main>
  );
}
