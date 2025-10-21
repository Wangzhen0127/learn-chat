"use client";
import { useState } from "react";
import Chartrt from "./components/charrt";
export default function Home() {
  const [docText, setDocText] = useState("");
  const [docId, setDocId] = useState("");
  const [uploadInfo, setUploadInfo] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const upload = async () => {
    setLoading(true);
    try {
      const fd = new FormData();
      if (docText.trim()) {
        fd.append("text", docText);
      }
      if (docId.trim()) {
        fd.append("docId", docId.trim());
      }
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setUploadInfo(`已加载文档 ${json.docId}，分块数 ${json.chunks}`);
      if (!docId) setDocId(json.docId);
    } catch (e: any) {
      setUploadInfo(e.message);
    } finally {
      setLoading(false);
    }
  };

  const search = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Search failed");
      setResults(json.results || []);
    } catch (e: any) {
      setUploadInfo(e.message);
    } finally {
      setLoading(false);
    }
  };
  const chart = async () => { 
    setLoading(true);
    try {
      const res = await fetch("/api/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Search failed");
      setResults(json.results || []);
    } catch (e: any) {
      setUploadInfo(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">最小知识库 Demo（文本分块 + 关键字检索）</h1>

      <section className="space-y-2">
        <label className="block text-sm font-medium">文档 ID（可选，用于归类）</label>
        <input
          className="w-full border rounded p-2"
          placeholder="如：kb-1"
          value={docId}
          onChange={(e) => setDocId(e.target.value)}
        />
      </section>

      <section className="space-y-2">
        <label className="block text-sm font-medium">粘贴文本（或直接用默认示例）</label>
        <textarea
          className="w-full border rounded p-2 h-40"
          placeholder="在此粘贴要导入的文本"
          value={docText}
          onChange={(e) => setDocText(e.target.value)}
        />
        <div className="flex gap-2">
          <button
            className="px-4 py-2 bg-black text-white rounded disabled:opacity-50"
            onClick={upload}
            disabled={loading}
          >
            {loading ? "处理中..." : "导入到知识库"}
          </button>
          <button
            className="px-3 py-2 border rounded"
            onClick={() =>
              setDocText(
                "FastGPT 是一个基于 RAG 的知识问答平台，支持文件上传、文本分块与检索增强生成。它采用 Next.js 作为前后端一体化框架。"
              )
            }
          >
            填充示例
          </button>
        </div>
        {uploadInfo && <p className="text-sm text-gray-600">{uploadInfo}</p>}
      </section>

      <section className="space-y-2">
        <label className="block text-sm font-medium">问题</label>
        <input
          className="w-full border rounded p-2"
          placeholder="例如：FastGPT 是什么？"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
          onClick={search}
          disabled={loading}
        >
          {loading ? "检索中..." : "检索片段"}
        </button>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">检索结果</h2>
        <ul className="space-y-2">
          {results.map((r, i) => (
            <li key={i} className="p-3 border rounded bg-gray-50">
              <div className="text-xs text-gray-500">doc: {r.docId} · #{r.index}</div>
              <div>{r.text}</div>
            </li>
          ))}
          {results.length === 0 && <li className="text-gray-500">暂无结果</li>}
        </ul>
      </section>
      <div className="mt-4">
        <Chartrt/>
        {/* <button className="px-4 py-2 text-white bg-blue-500 rounded" onClick={() => { chart() }}>
          搜索测试
        </button> */}

      </div>
    </div>
  );
}
