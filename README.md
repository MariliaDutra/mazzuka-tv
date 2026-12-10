# Mazzuka TV

TV pessoal estilo TuneGrid: canais temáticos passando vídeos em loop "ao vivo", com guia de programação. Feita para festas, no Fire TV, na Smart TV ou no computador.

- Site: https://mazzuka-tv.vercel.app (Vercel)
- Catálogo de canais e vídeos: Supabase, projeto mazzuka-jamboree, schema `mazzuka`
- Vídeos: YouTube (embed) e Cloudflare R2 (bucket `mazzuka-tv`)

## Arquivos

- `index.html`: a TV (player, guia de programação, controle remoto).
- `api/yt.js`: ajudante na Vercel para ler playlists do YouTube (e buscar vídeos de karaokê com `?q=`).
- `fila/`: Mazzukokê no celular — entrar na fila, ver a posição, e o painel do anfitrião (`/fila/#/painel`, com PIN). Dá para instalar na tela inicial.
- `karaoke/`: Mazzukokê na TV — chama a próxima pessoa com 15 s de contagem e toca o vídeo dela. Abre pelo guia (↑ no primeiro canal), pelo botão 🎤 Karaokê ou pela tecla K.

## Mazzukokê (karaokê)

Fila no Supabase (mesmo projeto, tabelas `karaoke_*`, separadas da TV). Na TV: **OK** começa agora · **←** esperar (a contagem para até alguém mandar começar) · **→** pular (duas vezes no meio da música) · **Voltar** volta para a TV. A pessoa chamada também pode apertar "Espera aí" ou "Tô pronta" no celular.

## Controles

↑ ↓ trocam de canal · OK abre o guia · Voltar fecha · ← → mostram o que está passando · M tira o som · F tela cheia
