# Luizin Mats

![Tela inicial do Luizin Mats](./portfolio-preview.png)

Um jogo de matemática com progressão, recompensas e uma pequena loja virtual. A ideia é deixar a prática de operações básicas mais dinâmica, usando partidas curtas e metas que evoluem com o jogador.

## Funcionalidades

- Modos de soma, subtração, multiplicação, divisão e operação mista.
- Questões geradas dinamicamente com dificuldade crescente.
- Rodadas com limite de tempo, sequência de acertos e recorde.
- Sistema de XP, níveis e moeda virtual (*Luizin Coins*).
- Loja de pets com habilidades que ajudam durante as partidas.
- Cadastro e login de usuários com Supabase Auth.
- Persistência de perfil, moedas e pets no Supabase.

## Tecnologias

- HTML, CSS e JavaScript
- Supabase (autenticação, banco de dados e funções SQL)
- SQL com políticas de Row Level Security (RLS)

## Executar localmente

1. Clone o repositório.
2. Configure a URL do projeto e a chave pública do Supabase em `config.js`.
3. Execute os comandos de criação do banco presentes em `supabase.sql` no SQL Editor do Supabase.
4. Sirva os arquivos com um servidor local; por exemplo:

```bash
python -m http.server 5500
```

5. Acesse `http://localhost:5500`.

Não use uma chave `service_role` no navegador. Para publicar o projeto, configure também as políticas e funções do banco conforme o SQL do repositório.

## Decisões técnicas

A lógica de partida fica no JavaScript do cliente. Operações importantes da economia do jogo, como calcular recompensas e comprar pets, são executadas por funções SQL no Supabase, em vez de confiar no preço enviado pela interface.

---

Desenvolvido por [Luizin](https://github.com/LLLuizin).
