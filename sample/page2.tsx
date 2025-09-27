"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState<{ id: number; name: string; length: number }[]>([]);

  // Lấy danh sách tài liệu đã upload
  const fetchDocuments = async () => {
    try {
      const res = await fetch("http://localhost:3001/documents");
      const data = await res.json();
      setDocuments(data);
    } catch (err) {
      console.error("❌ Không lấy được danh sách file", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Upload file
  const handleUpload = async () => {
    if (!file) {
      setUploadMessage("Chọn file trước đã");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:3001/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setUploadMessage(`✅ Upload thành công!`);
        await fetchDocuments(); // cập nhật lại danh sách file
      } else {
        setUploadMessage("❌ Lỗi: " + data.error);
      }
    } catch (err) {
      console.log(err);
      setUploadMessage("❌ Không kết nối được server");
    }
  };

  // Hỏi đáp
  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer("");
    setSources([]);

    try {
      const res = await fetch("http://localhost:3001/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (res.ok) {
        setAnswer(data.answer);
        setSources(data.sources || []);
      } else {
        setAnswer("❌ Lỗi: " + data.error);
      }
    } catch (err) {
      console.log(err);
      setAnswer("❌ Không kết nối được server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">📚 Hỏi đáp theo tài liệu</h1>

      {/* Upload */}
      <div className="mb-6">
        <input
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        <button
          onClick={handleUpload}
          className="ml-4 px-4 py-2 bg-blue-500 text-white rounded"
        >
          Upload
        </button>
        <p className="mt-2 text-sm text-gray-600">{uploadMessage}</p>
      </div>

      {/* Danh sách file */}
      <div className="mb-6">
        <h2 className="font-semibold mb-2">📂 Danh sách file đã import:</h2>
        {documents.length === 0 ? (
          <p className="text-gray-500 text-sm">Chưa có file nào</p>
        ) : (
          <ul className="list-disc pl-5 text-sm text-gray-700">
            {documents.map((doc) => (
              <li key={doc.id}>
                <span className="font-medium">{doc.name}</span> ({doc.length} ký tự)
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Hỏi đáp */}
      <div className="mb-6">
        <textarea
          className="w-full p-2 border rounded"
          rows={3}
          placeholder="Nhập câu hỏi..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button
          onClick={handleAsk}
          disabled={loading}
          className="mt-2 px-4 py-2 bg-green-600 text-white rounded"
        >
          {loading ? "Đang trả lời..." : "Hỏi"}
        </button>
      </div>

      {/* Kết quả */}
      {answer && (
        <div className="p-4 border rounded bg-gray-50">
          <h2 className="font-semibold mb-2">💡 Trả lời:</h2>
          <p className="whitespace-pre-line">{answer}</p>   {/* 👈 giữ xuống dòng */}

          {sources.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold">📖 Nguồn tham chiếu:</h3>
              <ul className="list-disc pl-5">
                {sources.map((s, i) => (
                  <li key={i} className="text-sm text-gray-700">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
