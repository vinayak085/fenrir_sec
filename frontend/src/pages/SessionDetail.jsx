import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getSession } from "../api";

const statusColors = {
  running: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  failed: "bg-red-500/10 text-red-400 border-red-500/30",
  max_steps: "bg-orange-500/10 text-orange-400 border-orange-500/30",
};

export default function SessionDetail() {
  const { sessionId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) return;
    loadSession();
  }, [sessionId]);

  async function loadSession() {
    try {
      const result = await getSession(sessionId);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-65px)] flex items-center justify-center bg-slate-950">
        <div className="text-slate-400 animate-pulse">Loading session...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[calc(100vh-65px)] flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Link
            to="/sessions"
            className="text-indigo-400 hover:text-indigo-300 text-sm"
          >
            Back to Sessions
          </Link>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { session, traces } = data;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-slate-950">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <Link
          to="/sessions"
          className="text-indigo-400 hover:text-indigo-300 text-sm mb-6 inline-block"
        >
          &larr; Back to Sessions
        </Link>

        {/* Session Card */}
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-white">{session.topic}</h1>
              <p className="text-slate-500 text-sm mt-1">ID: {session._id}</p>
              {session.createdAt && (
                <p className="text-slate-600 text-xs mt-1">
                  {new Date(session.createdAt).toLocaleString()}
                </p>
              )}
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
            <StatCard
              label="Duration"
              value={session.duration ? `${(session.duration / 1000).toFixed(1)}s` : "—"}
            />
            <StatCard
              label="Total Cost"
              value={session.totalCost ? `$${session.totalCost.toFixed(4)}` : "$0"}
            />
            <StatCard
              label="Total Tokens"
              value={session.totalTokens?.toLocaleString() || "0"}
            />
            <StatCard label="Traces" value={traces.length} />
          </div>
        </div>

        {/* Agent Pipeline Visualization */}
        {traces.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-white mb-4">
              Agent Pipeline
            </h2>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {traces.map((trace, i) => (
                <div key={trace._id || i} className="flex items-center gap-2">
                  <div
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${
                      trace.status === "success"
                        ? "bg-emerald-500/10 border-emerald-500/30"
                        : "bg-red-500/10 border-red-500/30"
                    }`}
                  >
                    <span
                      className={`text-xs font-bold uppercase ${
                        trace.agent === "research"
                          ? "text-blue-400"
                          : trace.agent === "analysis"
                          ? "text-purple-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {trace.agent}
                    </span>
                    <span className="text-slate-500 text-xs">
                      {trace.duration ? `${trace.duration}ms` : ""}
                    </span>
                  </div>
                  {i < traces.length - 1 && (
                    <svg
                      className="w-5 h-5 text-slate-600 flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Agent Traces */}
        {traces.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-white mb-4">
              Trace Details
            </h2>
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
                      <span className="text-slate-500 text-sm">
                        Step {trace.step}
                      </span>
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

                  {(trace.duration != null || trace.cost != null || trace.promptTokens != null) && (
                    <p className="text-slate-500 text-xs mb-3">
                      {trace.duration != null && `Duration: ${trace.duration}ms`}
                      {trace.cost != null && ` | Cost: $${trace.cost.toFixed(4)}`}
                      {trace.promptTokens != null &&
                        ` | Tokens: ${trace.promptTokens + (trace.completionTokens || 0)}`}
                    </p>
                  )}

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-slate-500 text-xs font-medium mb-1 uppercase tracking-wider">
                        Input
                      </p>
                      <pre className="bg-slate-800 rounded-lg p-3 text-slate-300 text-xs overflow-auto max-h-48 whitespace-pre-wrap">
                        {typeof trace.input === "string"
                          ? trace.input
                          : JSON.stringify(trace.input, null, 2)}
                      </pre>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs font-medium mb-1 uppercase tracking-wider">
                        Output
                      </p>
                      <pre className="bg-slate-800 rounded-lg p-3 text-slate-300 text-xs overflow-auto max-h-48 whitespace-pre-wrap">
                        {typeof trace.output === "string"
                          ? trace.output
                          : JSON.stringify(trace.output, null, 2)}
                      </pre>
                    </div>
                  </div>

                  {trace.error && (
                    <div className="mt-3 bg-red-500/10 rounded-lg p-3 text-red-400 text-xs">
                      {trace.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Final Report */}
        {session.finalReport && (
          <div>
            <h2 className="text-lg font-semibold text-white mb-4">
              Final Report
            </h2>
            <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8">
              <div className="prose prose-invert prose-indigo max-w-none">
                {session.finalReport.split("\n").map((line, i) => {
                  if (line.startsWith("# "))
                    return (
                      <h1
                        key={i}
                        className="text-2xl font-bold text-white mt-6 mb-3"
                      >
                        {line.replace("# ", "")}
                      </h1>
                    );
                  if (line.startsWith("## "))
                    return (
                      <h2
                        key={i}
                        className="text-xl font-semibold text-white mt-5 mb-2"
                      >
                        {line.replace("## ", "")}
                      </h2>
                    );
                  if (line.startsWith("### "))
                    return (
                      <h3
                        key={i}
                        className="text-lg font-medium text-indigo-300 mt-4 mb-2"
                      >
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
