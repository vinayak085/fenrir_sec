import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:8000/api";

export default function Sessions() {
  const { user, token } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    fetchSessions();
  }, [user]);

  async function fetchSessions() {
    try {
      // The backend doesn't have a "list sessions" endpoint, but the dashboard
      // endpoint can be used per-session. We'll show a message about this.
      setLoading(false);
    } catch (err) {
      setError("Failed to load sessions");
      setLoading(false);
    }
  }

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-65px)] flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <p className="text-slate-400 mb-4">Please sign in to view sessions</p>
          <Link
            to="/auth"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-65px)] bg-slate-950">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Sessions</h1>
            <p className="text-slate-400 mt-1">
              View your past research sessions and their traces
            </p>
          </div>
          <Link
            to="/"
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-5 py-2.5 rounded-lg transition-colors"
          >
            New Research
          </Link>
        </div>

        {/* Session ID lookup */}
        <SessionLookup />
      </div>
    </div>
  );
}

function SessionLookup() {
  const [sessionId, setSessionId] = useState("");
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLookup(e) {
    e.preventDefault();
    if (!sessionId.trim()) return;

    setLoading(true);
    setError("");
    setSessionData(null);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/dashboard/${sessionId.trim()}`, {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Session not found");
      setSessionData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleLookup} className="mb-8">
        <label className="block text-slate-300 text-sm font-medium mb-2">
          Look up a session by ID
        </label>
        <div className="flex gap-3">
          <input
            type="text"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            placeholder="Enter session ID..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-5 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
          <button
            type="submit"
            disabled={loading || !sessionId.trim()}
            className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-medium px-6 py-3 rounded-xl transition-colors cursor-pointer"
          >
            {loading ? "Loading..." : "Lookup"}
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-5 py-4 mb-6">
          {error}
        </div>
      )}

      {sessionData && <SessionDetail sessionData={sessionData} />}
    </div>
  );
}

function SessionDetail({ sessionData }) {
  const { session, traces } = sessionData;

  const statusColors = {
    running: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    failed: "bg-red-500/10 text-red-400 border-red-500/30",
    max_steps: "bg-orange-500/10 text-orange-400 border-orange-500/30",
  };

  return (
    <div className="space-y-6">
      {/* Session Card */}
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-white">{session.topic}</h3>
            <p className="text-slate-500 text-sm mt-1">ID: {session._id}</p>
          </div>
          <span
            className={`text-xs font-medium px-3 py-1 rounded-full border ${
              statusColors[session.status] || "bg-slate-700 text-slate-300"
            }`}
          >
            {session.status}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Duration" value={session.duration ? `${(session.duration / 1000).toFixed(1)}s` : "—"} />
          <StatCard label="Total Cost" value={session.totalCost ? `$${session.totalCost.toFixed(4)}` : "$0"} />
          <StatCard label="Total Tokens" value={session.totalTokens?.toLocaleString() || "0"} />
          <StatCard label="Traces" value={traces.length} />
        </div>
      </div>

      {/* Agent Traces */}
      {traces.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Agent Traces</h3>
          <div className="space-y-4">
            {traces.map((trace, i) => (
              <div
                key={trace._id || i}
                className="bg-slate-900 border border-slate-700 rounded-xl p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-bold uppercase px-2.5 py-1 rounded-md ${
                        trace.agent === "research"
                          ? "bg-blue-500/10 text-blue-400"
                          : trace.agent === "analysis"
                          ? "bg-purple-500/10 text-purple-400"
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {trace.agent}
                    </span>
                    <span className="text-slate-500 text-sm">Step {trace.step}</span>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded ${
                      trace.status === "success"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {trace.status}
                  </span>
                </div>

                {trace.duration != null && (
                  <p className="text-slate-500 text-xs mb-2">
                    Duration: {trace.duration}ms
                    {trace.cost != null && ` | Cost: $${trace.cost.toFixed(4)}`}
                    {trace.promptTokens != null &&
                      ` | Tokens: ${trace.promptTokens + (trace.completionTokens || 0)}`}
                  </p>
                )}

                <div className="grid md:grid-cols-2 gap-4 mt-3">
                  <div>
                    <p className="text-slate-500 text-xs font-medium mb-1 uppercase tracking-wider">
                      Input
                    </p>
                    <pre className="bg-slate-800 rounded-lg p-3 text-slate-300 text-xs overflow-auto max-h-40 whitespace-pre-wrap">
                      {typeof trace.input === "string"
                        ? trace.input
                        : JSON.stringify(trace.input, null, 2)}
                    </pre>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs font-medium mb-1 uppercase tracking-wider">
                      Output
                    </p>
                    <pre className="bg-slate-800 rounded-lg p-3 text-slate-300 text-xs overflow-auto max-h-40 whitespace-pre-wrap">
                      {typeof trace.output === "string"
                        ? trace.output
                        : JSON.stringify(trace.output, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Final Report */}
      {session.finalReport && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Final Report</h3>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6">
            <div className="prose prose-invert prose-indigo max-w-none">
              {session.finalReport.split("\n").map((line, i) => {
                if (line.startsWith("# "))
                  return (
                    <h1 key={i} className="text-2xl font-bold text-white mt-6 mb-3">
                      {line.replace("# ", "")}
                    </h1>
                  );
                if (line.startsWith("## "))
                  return (
                    <h2 key={i} className="text-xl font-semibold text-white mt-5 mb-2">
                      {line.replace("## ", "")}
                    </h2>
                  );
                if (line.startsWith("### "))
                  return (
                    <h3 key={i} className="text-lg font-medium text-indigo-300 mt-4 mb-2">
                      {line.replace("### ", "")}
                    </h3>
                  );
                if (line.startsWith("- "))
                  return (
                    <li key={i} className="text-slate-300 ml-4 list-disc">
                      {line.replace("- ", "")}
                    </li>
                  );
                if (line.trim() === "") return <br key={i} />;
                return (
                  <p key={i} className="text-slate-300 leading-relaxed mb-1">
                    {line}
                  </p>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-slate-800/50 rounded-xl p-3 text-center">
      <p className="text-slate-500 text-xs uppercase tracking-wider">{label}</p>
      <p className="text-white font-semibold mt-1">{value}</p>
    </div>
  );
}
