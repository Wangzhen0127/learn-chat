import { NextRequest } from "next/server";
import { chunkText } from "@/lib/chunker";
import { memoryStore } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const text = formData.get("text");
    const docId = (formData.get("docId") || "doc-" + Date.now()).toString();

    let content = "";
    if (typeof text === "string" && text.trim().length > 0) {
      content = text;
    } else if (file && typeof file === "object" && "arrayBuffer" in file) {
      const buf = Buffer.from(await (file as File).arrayBuffer());
      content = buf.toString("utf-8");
    } else {
      return new Response(JSON.stringify({ error: "No text or file provided" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const chunks = chunkText(content, { chunkSize: 500, overlap: 50 });
    memoryStore.addDocument(docId, chunks);

    return new Response(
      JSON.stringify({ docId, chunks: chunks.length }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

