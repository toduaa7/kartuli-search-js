/**
 * Fold Georgian Mtavruli into Mkhedruli and normalize spacing.
 * Uses Unicode compatibility normalization, not transliteration.
 */
export function normalizeGeorgian(text) {
  if (typeof text !== "string") throw new TypeError("Expected a string");
  return text.normalize("NFKC")
    .replace(/[\u1C90-\u1CBA\u1CBD-\u1CBF]/gu,
      char => String.fromCodePoint(char.codePointAt(0) - 0xbc0))
    .toLowerCase()
    .replace(/\s+/gu, " ")
    .trim();
}

function tokens(text) {
  return [...new Set(normalizeGeorgian(text).split(/\s+/u).filter(Boolean))];
}

/**
 * Index a snapshot of documents once; query repeatedly without renormalizing.
 * All query tokens must match; title matches rank above other matches.
 */
export function createSearchIndex(documents) {
  if (!Array.isArray(documents)) throw new TypeError("Expected an array");
  const ids = new Set();
  const index = documents.map((document, order) => {
    if (!document || typeof document.id !== "string" || !document.id.trim() ||
        typeof document.title !== "string" || !document.title.trim()) {
      throw new TypeError("Each document requires a nonempty string id and title");
    }
    if (ids.has(document.id)) throw new Error("Duplicate document id");
    ids.add(document.id);
    const { summary = "", keywords = "", category = "" } = document;
    for (const value of [summary, keywords, category]) {
      if (typeof value !== "string") throw new TypeError("Optional fields must be strings");
    }
    const title = normalizeGeorgian(document.title);
    return {
      document: Object.freeze({ id: document.id, title: document.title, summary, keywords, category }),
      title,
      text: normalizeGeorgian([document.title, summary, keywords].join(" ")),
      category,
      order
    };
  });

  return Object.freeze({
    size: index.length,
    search(query, { limit = 20, category } = {}) {
      if (typeof query !== "string") throw new TypeError("Expected a string query");
      if (!Number.isSafeInteger(limit) || limit < 0) throw new RangeError("limit must be a nonnegative safe integer");
      if (category !== undefined && typeof category !== "string") throw new TypeError("category must be a string");
      // Bound input without splitting Unicode code points.
      const normalized = Array.from(normalizeGeorgian(query)).slice(0, 160).join("");
      const words = tokens(normalized);
      if (!words.length || limit === 0) return [];
      const matches = [];
      for (const item of index) {
        if (category !== undefined && item.category !== category) continue;
        if (!words.every(word => item.text.includes(word))) continue;
        let score = item.title === normalized ? 1000 :
          item.title.startsWith(normalized) ? 100 : item.title.includes(normalized) ? 50 : 0;
        for (const word of words) score += item.title.includes(word) ? 10 : 1;
        matches.push({ document: item.document, score, order: item.order });
      }
      return matches.sort((a, b) => b.score - a.score || a.order - b.order)
        .slice(0, limit).map(({ document, score }) => ({ document, score }));
    }
  });
}
