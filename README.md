<div align="center">

# Luizin Mats

**Um jogo de cálculo mental com desafios, evolução de nível e uma loja de pets.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=222)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)

</div>

![Tela de acesso do Luizin Mats](./portfolio-preview.png)

## Sobre o projeto

O **Luizin Mats** é um jogo de matemática voltado para a prática de cálculo mental. O jogador escolhe uma operação, responde às contas dentro do tempo e tenta manter uma sequência de acertos.

A cada resposta correta, o nível da partida aumenta. O projeto também tem um sistema de experiência, moedas virtuais e uma loja em que é possível adquirir pets com habilidades que ajudam durante o jogo.

## Como funciona

1. O jogador entra na aplicação e acessa sua conta.
2. Escolhe um modo de jogo: soma, subtração, multiplicação, divisão ou misto.
3. Cada rodada apresenta uma conta com quatro alternativas e um limite de 30 segundos.
4. Ao acertar, a próxima questão fica mais difícil e a sequência continua.
5. O jogo registra o desempenho e atualiza a experiência e os dados da conta.
6. As moedas virtuais podem ser usadas na loja para adquirir pets.

## Funcionalidades

- **Cinco modos de jogo:** soma, subtração, multiplicação, divisão e modo misto.
- **Questões dinâmicas:** as contas são geradas durante a partida.
- **Dificuldade progressiva:** o nível da questão aumenta conforme o jogador acerta.
- **Tempo por questão:** cada conta tem um limite de 30 segundos.
- **Alternativas:** cada questão apresenta quatro opções de resposta.
- **Sequência e recorde:** o jogo acompanha os acertos seguidos e o melhor resultado.
- **Experiência e níveis:** respostas corretas concedem XP e ajudam a subir o nível da conta.
- **Luizin Coins:** moeda virtual usada no sistema de recompensas.
- **Loja de pets:** reúne personagens com preços e raridades diferentes.
- **Habilidades dos pets:** durante a partida, alguns pets podem eliminar alternativas erradas. Cada habilidade tem seu próprio tempo de recarga.
- **Conta de usuário:** cadastro e login por meio do Supabase Auth.
- **Dados salvos:** perfil, experiência, recordes, moedas e pets ficam ligados à conta do usuário.

## Algumas telas do projeto

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Escolha do modo de jogo</strong><br>
      <img src="./preview-menu.png" alt="Menu de seleção de modos do jogo" width="100%">
    </td>
    <td width="50%" valign="top">
      <strong>Loja de pets</strong><br>
      <img src="./preview-lojinha.png" alt="Loja com os pets disponíveis para compra" width="100%">
    </td>
  </tr>
</table>

<sub>As capturas do menu e da loja mostram o estado inicial das telas, sem uma conta de jogador conectada.</sub>

## Tecnologias utilizadas

- **HTML:** estrutura das telas.
- **CSS:** aparência, organização dos componentes e adaptação da interface.
- **JavaScript:** geração das questões, controle do tempo, pontuação, níveis, loja e interações.
- **Supabase Auth:** cadastro, login e sessão do usuário.
- **Supabase Database:** armazenamento dos perfis e dos pets.
- **SQL e Row Level Security (RLS):** criação das estruturas do banco e controle de acesso aos dados.

## Como executar no computador

### Requisitos

- Python instalado para iniciar um servidor local.
- Um projeto configurado no Supabase para utilizar autenticação e salvar os dados.

### 1. Baixe o projeto

~~~bash
git clone https://github.com/LLLuizin/Luizin-mats-com-lojinha.git
cd Luizin-mats-com-lojinha
~~~

### 2. Configure o Supabase

- Abra o arquivo **config.js**.
- Informe a URL do seu projeto Supabase e a chave pública/anon.
- Abra o arquivo **supabase.sql** e execute o conteúdo no SQL Editor do Supabase.

O banco precisa ter as tabelas, políticas de acesso e funções SQL utilizadas pela aplicação. A chave **service_role** nunca deve ser colocada no JavaScript do navegador.

### 3. Inicie o servidor local

Na pasta do projeto, execute:

~~~bash
python -m http.server 5500
~~~

Depois, acesse [http://localhost:5500](http://localhost:5500).

## Organização do projeto

- **index.html:** estrutura das telas de acesso, menu, jogo, resultados e loja.
- **style.css:** estilos da aplicação.
- **app.js:** lógica do jogo, geração das contas, controle do tempo, pontuação e interações.
- **config.js:** configurações públicas necessárias para conectar ao Supabase.
- **supabase.sql:** estruturas e funções SQL usadas pelo projeto.

---

**Desenvolvido por Luiz Felippe Fuly Netto da Silva.**

Contato: [lfelippenetto@gmail.com](mailto:lfelippenetto@gmail.com) · [GitHub](https://github.com/LLLuizin)
