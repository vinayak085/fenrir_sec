import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { startResearch } from "../api";
import { useAuth } from "../context/AuthContext";

const AGENT_STEPS = [
  { key: "research", label: "Researching", desc: "Gathering information on your topic..." },
  { key: "analysis", label: "Analyzing", desc: "Analyzing and deduplicating findings..." },
  { key: "writer", label: "Writing Report", desc: "Generating your professional report..." },
];

export default function Research() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [report, setReport] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) {
      navigate("/auth");
      return;
    }

    setError("");
    setReport(null);
    setSessionId(null);
    setLoading(true);

    // Simulate progress through agent steps while waiting
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => (prev < 2 ? prev + 1 : prev));
    }, 8000);

    try {
      const data = await startResearch(topic, user.id);
      clearInterval(stepInterval);
      setCurrentStep(2);
      setReport(data.report);
      setSessionId(data.sessionId);
    } catch (err) {
      clearInterval(stepInterval);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setTopic("");
    setReport(null);
    setSessionId(null);
    setCurrentStep(0);
    setError("");
  }

  return (
    <div className="min-h-[calc(100vh-65px)] bg-slate-950">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Hero */}
        {!report && !loading && (
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-white mb-4">
              AI-Powered Research
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Enter a topic and our multi-agent system will research, analyze,
              and generate a comprehensive report for you.
            </p>
          </div>
        )}

        {/* Input Form */}
        {!report && (
          <form onSubmit={handleSubmit} className="mb-10">
            <div className="flex gap-3">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={loading}
                placeholder="Enter a research topic... e.g., 'Latest advances in quantum computing'"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-5 py-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all disabled:opacity-50"
                required
              />
              <button
                type="submit"
                disabled={loading || !topic.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium px-8 py-4 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {loading ? "Running..." : "Start Research"}
              </button>
            </div>
          </form>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-5 py-4 mb-8">
            {error}
          </div>
        )}

        {/* Loading Progress */}
        {loading && (
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8">
            <h3 className="text-white text-lg font-semibold mb-6">
              Processing your research...
            </h3>
            <div className="space-y-4">
              {AGENT_STEPS.map((step, i) => (
                <div
                  key={step.key}
                  className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-500 ${
                    i < currentStep
                      ? "bg-emerald-500/10 border border-emerald-500/30"
                      : i === currentStep
                      ? "bg-indigo-500/10 border border-indigo-500/30"
                      : "bg-slate-800/50 border border-slate-700"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      i < currentStep
                        ? "bg-emerald-500 text-white"
                        : i === currentStep
                        ? "bg-indigo-500 text-white animate-pulse"
                        : "bg-slate-700 text-slate-400"
                    }`}
                  >
                    {i < currentStep ? "✓" : i + 1}
                  </div>
                  <div>
                    <p
                      className={`font-medium ${
                        i <= currentStep ? "text-white" : "text-slate-500"
                      }`}
                    >
                      {step.label}
                    </p>
                    <p
                      className={`text-sm ${
                        i <= currentStep ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Report */}
        {report && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Research Report</h2>
              <div className="flex gap-3">
                {sessionId && (
                  <button
                    onClick={() => navigate(`/sessions/${sessionId}`)}
                    className="text-sm text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 hover:border-indigo-500/50 px-4 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    View Details
                  </button>
                )}
                <button
                  onClick={handleReset}
                  className="text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  New Research
                </button>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8">
              <div className="prose prose-invert prose-indigo max-w-none">
                {report.split("\n").map((line, i) => {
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
                      <li
                        key={i}
                        className="text-slate-300 ml-4 list-disc"
                      >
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
