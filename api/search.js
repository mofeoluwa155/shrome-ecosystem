const WIKIPEDIA_API = "https://en.wikipedia.org/w/api.php";
const OPENALEX_API = "https://api.openalex.org/works";
const CROSSREF_API = "https://api.crossref.org/works";
const TIMEOUT_MS = 9000;

async function requestJson(url, headers) {
  const response = await fetch(url, {
    headers: headers || { "User-Agent": "SHROME-Search/0.2 (multi-source public knowledge preview)" },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!response.ok) throw new Error("A search source returned " + response.status);
  return response.json();
}

function normaliseWikipedia(data) {
  return (data && data.query && data.query.search ? data.query.search : []).map(function (item) {
    return {
      id: "wiki-" + item.pageid,
      title: item.title || "Untitled page",
      snippet: item.snippet || "",
      provider: "wikipedia",
      providerLabel: "Wikipedia",
      url: "https://en.wikipedia.org/?curid=" + encodeURIComponent(item.pageid),
      publishedAt: item.timestamp || null,
      detail: item.wordcount ? item.wordcount.toLocaleString() + " words" : "Encyclopedia article"
    };
  });
}

function normaliseOpenAlex(data) {
  return (data && data.results ? data.results : []).map(function (item) {
    const doiUrl = item.doi && /^https:\/\/doi\.org\//i.test(item.doi) ? item.doi : null;
    const landingUrl = item.primary_location && item.primary_location.landing_page_url;
    const url = doiUrl || landingUrl || item.id;
    return {
      id: item.id || "openalex-" + Math.random().toString(36).slice(2),
      title: item.title || "Untitled research work",
      snippet: [
        item.publication_year ? "Published " + item.publication_year + "." : "",
        item.type ? "Type: " + item.type + "." : "",
        item.authorships && item.authorships.length ? "Authors: " + item.authorships.slice(0, 3).map(function (entry) {
          return entry.author && entry.author.display_name;
        }).filter(Boolean).join(", ") + "." : ""
      ].filter(Boolean).join(" "),
      provider: "openalex",
      providerLabel: "OpenAlex",
      url: typeof url === "string" && /^https:\/\//i.test(url) ? url : item.id,
      publishedAt: item.publication_year ? String(item.publication_year) : null,
      detail: "Scholarly work"
    };
  });
}

function normaliseCrossref(data) {
  return (data && data.message && data.message.items ? data.message.items : []).map(function (item) {
    const title = Array.isArray(item.title) ? item.title[0] : item.title;
    const dateParts = item.published && item.published["date-parts"] && item.published["date-parts"][0];
    const publishedAt = dateParts ? dateParts.join("-") : null;
    const authors = (item.author || []).slice(0, 3).map(function (author) {
      return [author.given, author.family].filter(Boolean).join(" ");
    }).filter(Boolean).join(", ");
    const doi = item.DOI ? "https://doi.org/" + encodeURIComponent(item.DOI) : null;
    return {
      id: item.DOI || item.URL || "crossref-" + (title || "work"),
      title: title || "Untitled publication",
      snippet: [
        publishedAt ? "Published " + publishedAt + "." : "",
        item.publisher ? "Publisher: " + item.publisher + "." : "",
        authors ? "Authors: " + authors + "." : ""
      ].filter(Boolean).join(" "),
      provider: "crossref",
      providerLabel: "Crossref",
      url: doi || item.URL || "https://search.crossref.org/",
      publishedAt: publishedAt,
      detail: item.type ? String(item.type).replace(/-/g, " ") : "Publication metadata"
    };
  });
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET for search requests." });
  }

  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (query.length < 2) return res.status(400).json({ error: "Enter at least two characters." });
  if (query.length > 160) return res.status(400).json({ error: "Search queries must be 160 characters or fewer." });

  const wikiParams = new URLSearchParams({
    action: "query", list: "search", srsearch: query, srnamespace: "0",
    srlimit: "5", srprop: "snippet|timestamp|wordcount",
    format: "json", formatversion: "2"
  });
  const openAlexParams = new URLSearchParams({
    search: query, "per-page": "5",
    select: "id,doi,title,publication_year,authorships,primary_location,type"
  });
  const crossrefParams = new URLSearchParams({
    "query.bibliographic": query, rows: "5",
    select: "DOI,title,author,published,publisher,URL,type"
  });

  const jobs = [
    requestJson(WIKIPEDIA_API + "?" + wikiParams.toString(), {
      "User-Agent": "SHROME-Search/0.2 (public knowledge search)"
    }).then(normaliseWikipedia),
    requestJson(OPENALEX_API + "?" + openAlexParams.toString()).then(normaliseOpenAlex),
    requestJson(CROSSREF_API + "?" + crossrefParams.toString()).then(normaliseCrossref)
  ];

  const settled = await Promise.allSettled(jobs);
  const labels = ["Wikipedia", "OpenAlex", "Crossref"];
  const sources = settled.map(function (result, index) {
    return { name: labels[index], available: result.status === "fulfilled", count: result.status === "fulfilled" ? result.value.length : 0 };
  });
  const results = [];
  settled.forEach(function (result) {
    if (result.status === "fulfilled") results.push.apply(results, result.value);
  });

  if (!results.length) {
    return res.status(502).json({
      error: "All search sources are temporarily unavailable. Please try again shortly.",
      sources: sources
    });
  }

  return res.status(200).json({
    query: query,
    provider: "SHROME multi-source public knowledge",
    resultCount: results.length,
    sources: sources,
    results: results
  });
};
