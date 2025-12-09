import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Search, FileText, ArrowRightCircle, Sparkles, LogOut } from "lucide-react";
import { analyzeCareerPath } from "./services/api";
import AnalysisDashboard from "./components/AnalysisDashboard";
import type { CareerAnalysisResponse } from "./types";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import SignIn from "./auth/signin";

// ----------------------------------------------------------
// HOME PAGE
// ----------------------------------------------------------
const Home: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [targetRole, setTargetRole] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [view, setView] = useState<"input" | "analyzing" | "results">("input");
  const [analysis, setAnalysis] = useState<CareerAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!targetRole.trim() || !resumeText.trim()) {
      setError("Please provide both a target job title and your resume.");
      return;
    }

    setError(null);
    setView("analyzing");
    try {
      const result = await analyzeCareerPath(resumeText, targetRole, 6);
      setAnalysis(result);
      setView("results");
    } catch (err) {
      console.error(err);
      setError("Something went wrong while analyzing. Please try again.");
      setView("input");
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setView("input");
    setError(null);
  };

  const handleSignOut = async () => {
    try {
      console.log("Signing out...");
      await logout();
      console.log("Sign out complete, navigating to /signin");
      navigate("/signin");
    } catch (err: any) {
      console.error("Sign out error:", err);
    }
  };

  if (view === "results" && analysis) {
    return (
      <AnalysisDashboard
        data={analysis}
        onReset={handleReset}
        targetRole={targetRole}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center px-6 relative">
      {/* Sign Out Button - Top Right */}
      <button
        onClick={handleSignOut}
        className="absolute top-6 right-6 flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg font-medium text-sm transition-all"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>

      <div className="max-w-3xl w-full space-y-10 animate-fade-in">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-neon-blue" />
          <h1 className="text-xl font-bold text-slate-200 tracking-wide">
            CareerPulse AI
          </h1>
        </div>

        {/* Title */}
        <div>
          <h2 className="text-5xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">
            Find Your Next Role
          </h2>
          <p className="text-slate-400 mt-3 text-lg leading-relaxed">
            Paste your resume and tell us what you want to do. Our AI will
            analyze your fit and uncover high-match job opportunities.
          </p>
        </div>

        {/* Input Card */}
        <div className="glass-card p-8 rounded-3xl space-y-6 border border-white/10">

          {/* Target Role */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Search className="w-4 h-4 text-neon-blue" />
              Target Job Title
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Data Analyst, Software Engineer..."
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-neon-blue/40 outline-none"
            />
          </div>

          {/* Resume */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <FileText className="w-4 h-4 text-neon-purple" />
              Resume / Experience
            </label>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume or describe your experience..."
              rows={6}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-neon-purple/40 outline-none"
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-xs text-red-400">
              {error}
            </p>
          )}

          {/* Tip + Button */}
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Tip: The more detailed your resume text, the better the AI match accuracy.
            </p>

            <button
              onClick={handleAnalyze}
              disabled={view === "analyzing"}
              className="w-full flex items-center justify-center gap-2 bg-neon-blue/20 hover:bg-neon-blue/30 disabled:opacity-60 disabled:cursor-not-allowed text-neon-blue border border-neon-blue/30 py-3 rounded-xl font-medium text-sm transition-all backdrop-blur-md"
            >
              {view === "analyzing" ? (
                <>Analyzing…</>
              ) : (
                <>
                  Analyze & Find Jobs
                  <ArrowRightCircle className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Loading Overlay */}
        {view === "analyzing" && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4">
            <div className="w-full max-w-md glass-card border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-neon-blue animate-pulse" />
                <p className="text-sm text-slate-200 font-semibold">Analyzing your profile…</p>
              </div>

              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-gradient-to-r from-neon-blue to-neon-purple animate-[progress_1.8s_ease-in-out_infinite]" />
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                {[
                  "Parsing resume and target role",
                  "Matching to role competencies",
                  "Scoring gaps and strengths",
                  "Finding high-fit job paths",
                ].map((step, idx) => (
                  <div key={step} className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full bg-neon-blue/70 animate-ping"
                      style={{ animationDelay: `${idx * 150}ms` }}
                    />
                    <span className={idx < 2 ? "text-white" : "text-slate-400"}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleReset}
                className="w-full text-center text-slate-300 hover:text-white text-xs underline underline-offset-4"
              >
                Go back and edit inputs
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-slate-600 text-xs">
          Powered by Gemini 2.5 • Built with React & Tailwind
        </p>
      </div>
    </div>
  );
};

// ----------------------------------------------------------
// ROUTER WRAPPER
// ----------------------------------------------------------
const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Default → Sign In */}
          <Route path="/" element={<SignIn />} />

          {/* Protected Route */}
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;