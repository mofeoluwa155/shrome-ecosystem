const API = "https://en.wikipedia.org/w/api.php";
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET for search requests." });
  }
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (q.length < 2) return res.status(400).json({ error: "Enter at least two characters." });
  if (q.length > 160) return res.status(400).json({ error: "Search queries must be 160 characters or fewer." });
  const params = new URLSearchParams({
    action: "query", list: "search", srsearch: q, srnamespace: "0",
    srlimit: "8", srprop: "snippet|timestamp|wordcount",
    format: "json", formatversion: "2"
  });
  try {
    const response = await fetch(API + "?" + params.toString(), {
      headers: { "User-Agent": "SHROME-Search/0.1 (public knowledge search preview)" }
    });
    if (!response.ok) throw new Error("Provider error");
    const data = await response.json();
    const results = (data && data.query && data.query.search ? data.query.search : []).map(function (item) {
      return {
        pageId: item.pageid,
        title: item.title,
        snippet: item.snippet || "",
        wordCount: item.wordcount || 0,
        updatedAt: item.timestamp || null,
        url: "https://en.wikipedia.org/?curid=" + encodeURIComponent(item.pageid)
      };
    });
    return res.status(200).json({ query: q, provider: "Wikipedia", resultCount: results.length, results: results });
  } catch (error) {
    return res.status(502).json({ error: "Search is temporarily unavailable. Please try again shortly." });
  }
};
