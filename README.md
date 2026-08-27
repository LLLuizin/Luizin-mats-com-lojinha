# Matsluizin — versão final corrigida

## O que foi resolvido

### Progresso
O Supabase salva:
- recorde de acertos consecutivos (`best_streak`)
- total de contas acertadas (`total_correct`)

O salvamento ocorre logo após cada acerto e também quando a partida termina.

### Nível
O nível é da partida atual e NÃO é salvo no banco.

Fluxo:
Nível 1 → acerto → 2 → acerto → 3 → erro → volta para nível 1.

O recorde continua salvo.

Isso evita que o jogador perca e depois volte automaticamente para um nível antigo.

## Configuração do Supabase

1. Crie um projeto no Supabase.
2. Vá em SQL Editor.
3. Execute TODO o arquivo `supabase.sql`.
4. Vá em Project Settings → API.
5. Copie a Project URL e a Publishable/anon key.
6. Cole em `config.js`.

Exemplo:

const SUPABASE_URL = "https://xxxx.supabase.co";
const SUPABASE_ANON_KEY = "sua-chave-publica";

NUNCA coloque service_role ou secret key no navegador.

## Importante

Depois de substituir os arquivos pelo ZIP:
- atualize a página com Ctrl+F5;
- faça login novamente;
- jogue uma partida;
- acerte uma conta;
- confira Table Editor → profiles.

A coluna `best_streak` deve aumentar quando o recorde for superado.

## Se aparecer erro

Abra F12 → Console.

O código mostra:
`ERRO AO SALVAR PROGRESSO:`

A mensagem do Supabase indicará se existe problema de RLS, chave, sessão ou tabela.
