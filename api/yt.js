// Busca título e duração de vídeos do YouTube (e os vídeos de uma playlist)
// para montar a grade de programação. Uso:
//   /api/yt?ids=ID1,ID2,...      -> [{ id, t, d, embed }]
//   /api/yt?list=PLxxxx          -> { ids: [...] }
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function page(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'pt-BR,pt;q=0.9,en;q=0.8' } });
  return r.text();
}

module.exports = async (req, res) => {
  const q = req.query || {};
  res.setHeader('Cache-Control', 's-maxage=43200, stale-while-revalidate=604800');
  try {
    // Busca do karaokê: /api/yt?q=texto -> [{ id, t, c, len, embed }]
    if (q.q) {
      const text = String(q.q).slice(0, 120);
      const h = await page('https://www.youtube.com/results?sp=EgIQAQ%253D%253D&search_query=' + encodeURIComponent(text));
      const m = h.match(/var ytInitialData = (\{.*?\});<\/script>/s) || h.match(/ytInitialData"\]\s*=\s*(\{.*?\});/s);
      const found = [];
      if (m) {
        const walk = o => {
          if (!o || typeof o !== 'object' || found.length >= 8) return;
          if (o.videoRenderer && o.videoRenderer.videoId) {
            const v = o.videoRenderer;
            found.push({
              id: v.videoId,
              t: (v.title && (v.title.runs || []).map(r => r.text).join('')) || '',
              c: (v.ownerText && v.ownerText.runs && v.ownerText.runs[0] && v.ownerText.runs[0].text) || '',
              len: (v.lengthText && v.lengthText.simpleText) || ''
            });
            return;
          }
          for (const k in o) walk(o[k]);
        };
        try { walk(JSON.parse(m[1])); } catch (e) {}
      }
      // confere se o dono do vídeo deixa tocar fora do YouTube
      const out = await Promise.all(found.map(async v => {
        try { const w = await page('https://www.youtube.com/watch?v=' + v.id); return Object.assign(v, { embed: !/"playableInEmbed":false/.test(w) }); }
        catch (e) { return v; }
      }));
      res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
      return res.status(200).json(out);
    }
    if (q.list) {
      const list = String(q.list).replace(/[^\w-]/g, '');
      const h = await page('https://www.youtube.com/playlist?list=' + list);
      const ids = [];
      const re = /"playlistVideoRenderer":\{"videoId":"([\w-]{11})"/g;
      let m;
      while ((m = re.exec(h))) if (!ids.includes(m[1])) ids.push(m[1]);
      return res.status(200).json({ ids });
    }
    const ids = String(q.ids || '').split(',').filter(x => /^[\w-]{11}$/.test(x)).slice(0, 30);
    const out = await Promise.all(ids.map(async id => {
      try {
        const h = await page('https://www.youtube.com/watch?v=' + id);
        const d = (h.match(/"lengthSeconds":"(\d+)"/) || [])[1];
        let t = (h.match(/<meta name="title" content="([^"]*)"/) || [])[1];
        if (!t) { const m = h.match(/<title>([^<]*)<\/title>/); t = m && m[1].replace(/ - YouTube$/, ''); }
        return { id, d: d ? +d : null, t: t ? decode(t) : null, embed: !/"playableInEmbed":false/.test(h) };
      } catch (e) { return { id }; }
    }));
    res.status(200).json(out);
  } catch (e) {
    res.status(200).json(q.list ? { ids: [] } : []);
  }
};
