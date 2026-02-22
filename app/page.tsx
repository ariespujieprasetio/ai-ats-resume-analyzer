"use client";

import { useState } from "react";
import { CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  function getScoreColor(score: number) {
    if (score < 60) return "#ef4444"; // red
    if (score < 80) return "#facc15"; // yellow
    return "#22c55e"; // green
  }

  async function handleSubmit() {
    if (!file || !role) return alert("Upload CV & isi role!");

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("role", role);

    const res = await fetch("/api/analyze", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setResult(data);
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-900 to-black flex items-center justify-center text-white p-6">
    <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl bg-white/5 backdrop-blur-xl rounded-2xl p-5 sm:p-8 shadow-2xl border border-white/10">

    <h1 className="text-2xl sm:text-4xl font-bold mb-2 text-center">
          AI ATS Resume Analyzer
        </h1>
        <p className="text-gray-400 text-center mb-6">
          Optimize your resume for your dream job instantly.
        </p>

        <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              setFile(e.dataTransfer.files?.[0] || null);
            }}
            className={`flex flex-col items-center justify-center w-full h-28 sm:h-36 border-2 border-dashed rounded-xl cursor-pointer transition mb-4
            ${
              dragActive
                ? "border-blue-400 bg-blue-500/10"
                : "border-white/20 bg-white/5 hover:bg-white/10"
            }`}
          >
            {!file ? (
              <span className="text-gray-400 text-sm">
                📄 Drag & drop your CV here or click to upload
              </span>
            ) : (
              <div className="flex items-center gap-2 text-blue-400 text-sm">
                ✅ {file.name}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setFile(null);
                  }}
                  className="text-red-400 ml-2"
                >
                  ✕
                </button>
              </div>
            )}

            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>

        <input
          type="text"
          placeholder="Target Role (e.g. Software Engineer)"
          className="border border-white/20 bg-white/5 p-2 w-full rounded-lg mb-4"
          onChange={(e) => setRole(e.target.value)}
        />

        <button
          onClick={handleSubmit}
          className="w-full bg-linear-to-r from-blue-500 to-indigo-600 py-3 sm:py-2 rounded-lg font-semibold"
        >
          {loading ? "Analyzing Resume..." : "Analyze Resume"}
        </button>

        {result && (
          <div className="mt-8 space-y-6">

          <div className="w-24 sm:w-32 mx-auto mt-6">
          <CircularProgressbar
            value={result.atsScore}
            text={`${result.atsScore}`}
            styles={{
              path: {
                stroke: getScoreColor(result.atsScore),
                strokeLinecap: "round",
              },
              text: {
                fill: getScoreColor(result.atsScore),
                fontSize: "24px",
                fontWeight: "bold",
              },
              trail: {
                stroke: "#1e293b",
              },
            }}
          />
            <p className="text-center text-gray-400 mt-2 text-sm">
              ATS Score
            </p>
          </div>

            <div>
            <h3 className="font-semibold mb-2">Missing Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {result.missingKeywords?.map((k: string) => (
                  <span
                    key={k}
                    className="bg-red-500/10 text-red-400 px-3 py-1 rounded-full text-xs sm:text-sm border border-red-400/20"
                  >
                    {k}
                  </span>
                ))}
              </div>
            </div>

            <div>
            <h3 className="font-semibold mb-2">Recommended Improvements</h3>
              <div className="space-y-2">
                {result.improvedPoints?.map((p: string) => (
                  <div
                    key={p}
                    className="flex items-start gap-2 bg-green-500/5 border border-green-400/10 rounded-lg p-2"
                  >
                    <span className="text-green-400 mt-1">✔</span>
                    <p className="text-gray-300 text-sm">{p}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Summary</h3>
              <p className="text-gray-300 bg-white/5 p-3 rounded-lg border border-white/10">
                {result.summary}
              </p>
            </div>

          </div>
        )}
      </div>
    </main>
  );
}