export interface ChunkOptions {
  chunkSize?: number; // number of characters per chunk
  overlap?: number; // number of overlapping characters between chunks
}

// Simple character-based chunker suitable for mixed-language text (including CJK)
export function chunkText(text: string, opts: ChunkOptions = {}): string[] {
  const chunkSize = Math.max(50, Math.min(4000, opts.chunkSize ?? 500));
  const overlap = Math.max(0, Math.min(chunkSize - 1, opts.overlap ?? 50));

  const clean = text.replace(/\s+$/g, "");
  if (!clean) return [];

  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    const end = Math.min(clean.length, start + chunkSize);
    const chunk = clean.slice(start, end);
    chunks.push(chunk);
    if (end >= clean.length) break;
    start = end - overlap;
  }
  return chunks;
}

