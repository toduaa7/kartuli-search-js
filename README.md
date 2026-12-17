# Kartuli Search

Dependency-free Georgian text normalization and local document search for educational websites, small catalogs, and documentation.

ქართული ტექსტის ნორმალიზაციისა და ძიების მსუბუქი ბიბლიოთეკა საგანმანათლებლო საიტებისთვის, მცირე კატალოგებისა და დოკუმენტაციისთვის.

## Features / შესაძლებლობები

- Mtavruli (ᲥᲐᲠᲗᲣᲚᲘ) and Mkhedruli (ქართული) match consistently.
- Unicode NFKC normalization, case folding and whitespace cleanup.
- Index once, search repeatedly without renormalizing the documents.
- All query words must match; exact and partial title matches rank higher.
- Category filtering, result limits and TypeScript declarations.
- No dependencies, server, external API or user data collection.

## Quick start / სწრაფი დაწყება

Requires Node.js 22+ for development. No dependencies need installation.

    npm test
    npm run demo -- ქართული

Use the source in a local ESM project:

```js
import { createSearchIndex, normalizeGeorgian } from "./src/index.js";

const index = createSearchIndex([
  { id: "language", title: "ქართული ენა", summary: "ანბანი და დამწერლობა", category: "education" },
  { id: "history", title: "საქართველოს ისტორია", keywords: "დიდგორი დავით აღმაშენებელი", category: "history" },
]);

console.log(normalizeGeorgian("ᲥᲐᲠᲗᲣᲚᲘ")); // ქართული
console.log(index.search("ᲥᲐᲠᲗᲣᲚᲘ", { limit: 5 }));
```

The package is not published to npm. To use it in another local Node project, copy the source or install the checked-out repository by local path.

## API

- `normalizeGeorgian(text)`: returns a normalized string; does not transliterate or remove punctuation.
- `createSearchIndex(documents)`: creates a snapshot of an array of records with nonempty unique string IDs and titles, optional string summaries, keywords and categories.
- `index.size`: indexed document count.
- `index.search(query, { limit = 20, category } = {})`: returns ranked objects with `document` and numeric `score`. Empty queries return an empty array. Queries are capped at 160 Unicode code points after normalization. Category matching is exact and case-sensitive. Ties preserve insertion order.

## Limitations / შეზღუდვები

This is a small in-memory substring search, not a full-text search engine. It does not provide Georgian morphological stemming, typo correction, transliteration, punctuation stripping, or a database index. Search scans the indexed records; rebuild the index when content changes. It is designed for small/medium local catalogs, not unbounded datasets. Ranking scores are heuristics, not probabilities.

## Origin / წარმოშობა

Inspired by the Georgian normalization and search used by Gavigot Meti (https://gavigotmeti.ge). This standalone prototype is not yet integrated into the production site. No private site content, infrastructure configuration or commit history is included.

## Contributions

Issues and pull requests are welcome once the repository is published. Include a reproducible example and tests for behavior changes, especially changes to Unicode handling. Never include private data in examples.

## License

Proposed MIT license for review by the project owner before public release. The package remains marked private to prevent accidental npm publication until the owner chooses to release it.
