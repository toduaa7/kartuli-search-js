export interface SearchDocument {
  id: string;
  title: string;
  summary?: string;
  keywords?: string;
  category?: string;
}
export interface SearchOptions {
  limit?: number;
  category?: string;
}
export interface SearchResult {
  document: Readonly<Required<SearchDocument>>;
  score: number;
}
export interface SearchIndex {
  readonly size: number;
  search(query: string, options?: SearchOptions): SearchResult[];
}
export function normalizeGeorgian(text: string): string;
export function createSearchIndex(documents: readonly SearchDocument[]): SearchIndex;
