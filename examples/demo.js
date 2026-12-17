import { createSearchIndex } from "../src/index.js";
const index = createSearchIndex([
  { id: "language", title: "ქართული ენა", summary: "ანბანი და დამწერლობა" },
  { id: "history", title: "საქართველოს ისტორია", keywords: "დიდგორი დავით აღმაშენებელი" },
  { id: "math", title: "მათემატიკა", keywords: "ალგებრა გეომეტრია" }
]);
console.log(index.search(process.argv.slice(2).join(" ") || "ᲥᲐᲠᲗᲣᲚᲘ"));
