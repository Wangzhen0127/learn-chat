export type DocId = string;

export interface StoredChunk {
  id: string; // unique chunk id
  docId: DocId;
  index: number; // order within document
  text: string;
}

// Very simple in-memory store. In production, replace with DB + vector index.
class MemoryStore {
  private chunks: StoredChunk[] = [];
  private seq = 0;

  addDocument(docId: DocId, chunks: string[]) {
    chunks.forEach((text, i) => {
      this.chunks.push({ id: `${++this.seq}`, docId, index: i, text });
    });
  }

  listDocIds(): DocId[] {
    return Array.from(new Set(this.chunks.map((c) => c.docId)));
  }

  // Simple scoring: term frequency with case-insensitive matching
  search(query: string, topK = 5): StoredChunk[] {
    const q = query.trim();
    if (!q) return [];
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const scored = this.chunks
      .map((c) => {
        const text = c.text.toLowerCase();
        let score = 0;
        for (const t of terms) {
          // count occurrences
          const matches = text.match(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"));
          score += matches ? matches.length : 0;
        }
        return { c, score };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map((s) => s.c);
    return scored;
  }
}

export const memoryStore = new MemoryStore();

