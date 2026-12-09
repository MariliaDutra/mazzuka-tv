# Mazzuka TV

TV pessoal estilo TuneGrid: canais temáticos passando vídeos em loop "ao vivo", com guia de programação. Feita para festas, no Fire TV, na Smart TV ou no computador.

- Site: https://mazzuka-tv.vercel.app (Vercel)
- Catálogo de canais e vídeos: Supabase, projeto mazzuka-jamboree, schema `mazzuka`
- Vídeos: YouTube (embed) e Cloudflare R2 (bucket `mazzuka-tv`)

## Arquivos

- `index.html`: a TV (player, guia de programação, controle remoto).
- `api/yt.js`: ajudante na Vercel para ler playlists do YouTube.

## Controles

↑ ↓ trocam de canal · OK abre o guia · Voltar fecha · ← → mostram o que está passando · M tira o som · F tela cheia
