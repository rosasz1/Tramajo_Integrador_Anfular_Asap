import express from "express";
import cors from "cors";
import crypto from "crypto";

const app = express();
app.use(cors());

const PORT = process.env.PORT || 3001;

const MARVEL_PUBLIC = process.env.MARVEL_PUBLIC;
const MARVEL_PRIVATE = process.env.MARVEL_PRIVATE;
const MARVEL_BASE = "https://gateway.marvel.com/v1/public";

function signMarvel(extra = {}) {
  const ts = Date.now().toString();
  const hash = crypto.createHash("md5").update(ts + MARVEL_PRIVATE + MARVEL_PUBLIC).digest("hex");
  const qs = new URLSearchParams({ ts, apikey: MARVEL_PUBLIC, hash, ...extra });
  return qs.toString();
}

app.get("/api/marvel/characters", async (req, res) => {
  try {
    const q = req.query.q || "";
    const limit = req.query.limit || "10";
    const url = `${MARVEL_BASE}/characters?${signMarvel({ nameStartsWith: q, limit, orderBy: "name" })}`;
    const r = await fetch(url);
    res.status(r.status).json(await r.json());
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/marvel/characters/:id", async (req, res) => {
  try {
    const url = `${MARVEL_BASE}/characters/${req.params.id}?${signMarvel()}`;
    const r = await fetch(url);
    res.status(r.status).json(await r.json());
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/marvel/characters/:id/comics/top", async (req, res) => {
  try {
    const url = `${MARVEL_BASE}/characters/${req.params.id}/comics?${signMarvel({ orderBy: "-onsaleDate", limit: "5" })}`;
    const r = await fetch(url);
    res.status(r.status).json(await r.json());
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/marvel/characters/:id/comics/first", async (req, res) => {
  try {
    const url = `${MARVEL_BASE}/characters/${req.params.id}/comics?${signMarvel({ orderBy: "onsaleDate", limit: "1" })}`;
    const r = await fetch(url);
    res.status(r.status).json(await r.json());
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const TMDB_KEY = process.env.TMDB_KEY;
const TMDB_BASE = "https://api.themoviedb.org/3";

app.get("/api/tmdb/movies", async (req, res) => {
  try {
    const name = (req.query.q || "").toString().trim();
    if (!TMDB_KEY || !name) return res.json({ results: [] });

    const searchUrl = `${TMDB_BASE}/search/movie?api_key=${TMDB_KEY}&language=es-ES&query=${encodeURIComponent(name)}&include_adult=false&region=AR`;
    const sr = await fetch(searchUrl);
    const sj = await sr.json();

    const filtered = (sj.results || [])
      .filter(m => (m.title || "").toLowerCase().includes(name.toLowerCase()) || (m.original_title || "").toLowerCase().includes(name.toLowerCase()))
      .sort((a,b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .slice(0, 5);

    if (filtered.length === 0) {
      const discoverUrl = `${TMDB_BASE}/discover/movie?api_key=${TMDB_KEY}&with_companies=420&sort_by=popularity.desc&language=es-ES&include_adult=false&region=AR&page=1`;
      const dr = await fetch(discoverUrl);
      const dj = await dr.json();
      return res.json({ results: (dj.results || []).slice(0,5) });
    }

    res.json({ results: filtered });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(PORT, () => console.log(`API proxy listo en http://localhost:${PORT}`));
