"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState<
    { id: number; name: string; chunks: number }[]
  >([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    { id: number; name: string; chunks: number }[]
  >([]);
  const [config, setConfig] = useState({
    model: "",
    temperature: 0,
    maxTokens: 0,
  });

  // Lấy danh sách tài liệu
  const fetchDocuments = async () => {
    try {
      const res = await fetch("http://localhost:3001/documents");
      const data = await res.json();
      setDocuments(data);
    } catch (err) {
      console.error("❌ Không lấy được danh sách file", err);
    }
  };

  // Lấy config chatbot
  const fetchConfig = async () => {
    try {
      const res = await fetch("http://localhost:3001/config");
      const data = await res.json();
      setConfig(data);
    } catch (err) {
      console.error("❌ Không lấy được config", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchConfig();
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
        await fetchDocuments();
      } else {
        setUploadMessage("❌ Lỗi: " + data.error);
      }
    } catch (err) {
      console.log(err);
      setUploadMessage("❌ Không kết nối được server");
    }
  };

  // Xóa tài liệu
  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa tài liệu này?")) return;
    try {
      const res = await fetch(`http://localhost:3001/documents/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        alert("🗑️ " + data.message);
        await fetchDocuments();
      } else {
        alert("❌ " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("❌ Lỗi kết nối server");
    }
  };

  // Reset toàn bộ tài liệu
  const handleSync = async () => {
    if (!confirm("Xóa toàn bộ tài liệu đã upload?")) return;
    try {
      const res = await fetch("http://localhost:3001/documents/sync", {
        method: "POST",
      });
      const data = await res.json();
      alert("🔄 " + data.message);
      await fetchDocuments();
    } catch (err) {
      console.error(err);
    }
  };

  // Hỏi đáp
  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer("");

    try {
      const res = await fetch("http://localhost:3001/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (res.ok) {
        setAnswer(data.answer);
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

  // Tìm kiếm
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const res = await fetch(
        `http://localhost:3001/search?q=${encodeURIComponent(searchQuery)}`
      );
      const data = await res.json();
      if (res.ok) {
        setSearchResults(data.results);
      } else {
        setSearchResults([]);
        alert("❌ " + data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Cập nhật config chatbot
  const handleUpdateConfig = async () => {
    try {
      const res = await fetch("http://localhost:3001/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      alert("⚙️ " + data.message);
      setConfig(data.config);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">📚 Chatbot theo tài liệu</h1>

      {/* Upload */}
      <div className="mb-6">
        <h2 className="font-semibold">⬆️ Upload file</h2>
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
        <h2 className="font-semibold">📂 Danh sách tài liệu</h2>
        {documents.length === 0 ? (
          <p className="text-gray-500 text-sm">Chưa có file nào</p>
        ) : (
          <ul className="list-disc pl-5 text-sm text-gray-700">
            {documents.map((doc) => (
              <li key={doc.id} className="flex items-center gap-2">
                <span className="font-medium">{doc.name}</span> (
                {doc.chunks} đoạn)
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="ml-2 px-2 py-1 bg-red-500 text-white rounded text-xs"
                >
                  Xóa
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          onClick={handleSync}
          className="mt-2 px-3 py-1 bg-gray-700 text-white rounded text-sm"
        >
          🔄 Reset toàn bộ
        </button>
      </div>

      {/* Tìm kiếm */}
      <div className="mb-6">
        <h2 className="font-semibold">🔍 Tra cứu tài liệu</h2>
        <input
          type="text"
          placeholder="Nhập từ khóa..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border p-2 rounded w-2/3"
        />
        <button
          onClick={handleSearch}
          className="ml-2 px-3 py-2 bg-purple-600 text-white rounded"
        >
          Tìm
        </button>
        {searchResults.length > 0 && (
          <div className="mt-3 p-3 border rounded bg-gray-50">
            <h3 className="font-medium">Kết quả:</h3>
            <ul className="list-disc pl-5 text-sm text-gray-700">
              {searchResults.map((r) => (
                <li key={r.id}>
                  {r.name} ({r.chunks} đoạn)
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Hỏi đáp */}
      <div className="mb-6">
        <h2 className="font-semibold">💬 Hỏi đáp</h2>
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
      {answer && (
        <div className="p-4 border rounded bg-gray-50">
          <h2 className="font-semibold mb-2">💡 Trả lời:</h2>
          <p className="whitespace-pre-line">{answer}</p>
        </div>
      )}

      {/* Config */}
      <div className="mb-6 mt-8">
        <h2 className="font-semibold">⚙️ Cấu hình Chatbot</h2>
        <div className="space-y-2 mt-2">
          <input
            className="border p-2 rounded w-full"
            placeholder="Model"
            value={config.model}
            onChange={(e) => setConfig({ ...config, model: e.target.value })}
          />
          <input
            type="number"
            className="border p-2 rounded w-full"
            placeholder="Temperature"
            value={config.temperature}
            onChange={(e) =>
              setConfig({ ...config, temperature: Number(e.target.value) })
            }
          />
          <input
            type="number"
            className="border p-2 rounded w-full"
            placeholder="Max tokens"
            value={config.maxTokens}
            onChange={(e) =>
              setConfig({ ...config, maxTokens: Number(e.target.value) })
            }
          />
          <button
            onClick={handleUpdateConfig}
            className="px-4 py-2 bg-orange-500 text-white rounded"
          >
            Lưu cấu hình
          </button>
        </div>
      </div>
    </div>
  );
}
