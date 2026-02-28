import { useState } from "react";

export default function PDFSummary() {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  // ==============================
  // HANDLE PDF UPLOAD
  // ==============================
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // ==============================
  // SEND TO BACKEND
  // ==============================
  const handleUpload = async () => {
    if (!file) {
      alert("Please select a PDF file");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/api/summary", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      setSummary(data.summary || "No summary returned.");

    } catch (error) {
      console.log(error);
      setSummary("Error generating summary 🚫");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-200 via-purple-200 to-pink-200 p-10">

      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-xl">

        <h1 className="text-3xl font-bold mb-6 text-center">
          📄 AI PDF Summary
        </h1>

        <div className="flex flex-col gap-4">

          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="p-3 border rounded-lg"
          />

          <button
            onClick={handleUpload}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
          >
            {loading ? "Summarizing..." : "Generate Summary"}
          </button>

        </div>

        {summary && (
          <div className="mt-8 p-6 bg-gray-100 rounded-xl">
            <h2 className="text-xl font-semibold mb-3">
              Summary:
            </h2>
            <p className="whitespace-pre-wrap">
              {summary}
            </p>
          </div>
        )}

      </div>

    </div>
  );
}