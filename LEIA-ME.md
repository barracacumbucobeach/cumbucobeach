# Barraca Cumbuco Beach, modelo 8 (modelo 7 com a página inicial cheia de efeitos)

- `index.html`: página inicial.
- `reservar.html`: página só de reservas (monta a mensagem e abre o WhatsApp (85) 98177-7390).
- `admin.html`: configurações do site (link "Área do administrador" no rodapé).

## O que dá para mudar em `admin.html`
- Geral: nome da barraca e palavras da faixa que passa.
- Topo da página: as três fotos do início.
- Áreas de reserva: título, descrição e várias fotos de cada ambiente (Área, Tenda, Salão) e de cada espaço (Área 1, Tenda 2...).
- Cozinha e drinks: foto, nome e ingredientes de cada item.
- Fotos e Instagram: fotos da faixa "Quem vem, volta" e o passo a passo do Instagram automático, que é opcional.
- Cópia: exportar, importar e voltar ao padrão.

## Fotos: onde ficam e o que acontece se o Supabase pausar
- As fotos do site são arquivos da pasta `img/`. Quem entrega esses arquivos é a hospedagem do site (GitHub), não o Supabase. Por isso elas continuam aparecendo mesmo com o Supabase pausado.
- **Para trocar uma foto de vez**, substitua o arquivo em `img/` mantendo o mesmo nome (JPG, por volta de 1400 px no lado maior). É o jeito que nunca depende do Supabase.
- Fotos trocadas pela página de configurações (`admin.html`) ficam salvas só no aparelho onde foram trocadas, até a nuvem ser ligada (abaixo).

| Arquivo em `img/` | Onde aparece |
| --- | --- |
| `topo-tenda.jpg`, `casal-coco.jpg`, `camarao-crocante.jpg` | Topo da página inicial |
| `coco-praia.jpg`, `caranguejo.jpg`, `gin-tonica.jpg` | "O dia na barraca" (9h, 12h, 15h) |
| `casal-coco.jpg`, `peixe-frito.jpg`, `cervejas.jpg`, `drink-flor.jpg` | "Qual é a ocasião?" |
| `casal-coco.jpg`, `coco-praia.jpg` | Ambiente Área |
| `tenda-azul.jpg`, `tenda-laranja.jpg` | Ambiente Tenda |
| `moca-palapa.jpg`, `entrada-menino.jpg` | Ambiente Salão |
| `peixada.jpg`, `peixe-delicia.jpg`, `peixe-camarao.jpg`, `peixe-frito.jpg`, `camarao-crocante.jpg`, `carne-farofa.jpg` | Cozinha (página inicial) e cardápio |
| `gin-tonica.jpg`, `caipirinha.jpg`, `drink-sunset.jpg`, `cervejas.jpg`, `skol-bolinhos.jpg`, `coco-praia.jpg` | Drinks (página inicial) e cardápio |
| 20 fotos: as de pratos, drinks e tendas acima e mais `caranguejo.jpg`, `camarao-alho.jpg`, `carne-sol.jpg`, `drink-morango.jpg`, `drink-flor.jpg` | Faixa de fotos "Quem vem, volta" |

As fotos de pratos, drinks, tendas e clientes vieram do Instagram @cumbucobeachbrasil (dezembro de 2026), em capturas com cerca de 940 px de largura. `moca-palapa.jpg`, `entrada-menino.jpg` e `entrada-menina.jpg` são as antigas.

## Supabase: o site não depende dele para funcionar
- A reserva monta a mensagem e abre o WhatsApp da barraca. Isso não passa pelo Supabase, então funciona com ele ligado, pausado ou desligado.
- A ligação com a nuvem fica no começo de `js/site.js`, no bloco `NUVEM` (endereço do projeto, chave pública e a tabela `site_config`, com as colunas `id` e `dados`). Vazio, o site usa o conteúdo padrão e o que foi salvo no aparelho.
- Com a nuvem ligada, se o Supabase estiver pausado, lento ou fora do ar:
  1. o site espera no máximo 2,5 segundos;
  2. usa a última cópia do conteúdo guardada no aparelho do visitante;
  3. se for a primeira visita, usa o conteúdo padrão, com as fotos da pasta `img/`;
  4. foto guardada no Supabase que não carregar é trocada pela foto padrão do mesmo lugar. Prato ou drink novo, que não existe no conteúdo padrão, fica com o cartão da logo (`img/sem-foto.jpg`), nunca com a foto de outro item. O mesmo cartão aparece em item cadastrado sem foto.
- O que deixa de valer enquanto ele estiver pausado: aviso do dia, agenda, espaços ocupados e fotos trocadas pelo painel que ainda não estejam na cópia do aparelho. A barraca confirma a reserva pelo WhatsApp do mesmo jeito.
- `NUVEM.gravar` e `NUVEM.reserva` são os pontos para o painel com login gravar as configurações e registrar a reserva. O registro acontece depois de abrir o WhatsApp e nunca trava o envio.

## Instagram automático (opcional)
- Do jeito que o site vai, a faixa "Quem vem, volta" mostra as fotos do próprio site (as da aba "Fotos e Instagram" das configurações). Nada precisa ser feito.
- Quem quiser pode ligar o Instagram automático: aí a faixa passa a mostrar sozinha as 12 publicações mais recentes de @cumbucobeachbrasil, no lugar das fotos do site. O passo a passo completo está em `admin.html`, aba "Fotos e Instagram".
- A ligação é direta com o Instagram (Meta), sem serviço de terceiros. A conta autoriza uma vez no painel da Meta, que entrega uma chave. Essa chave fica só no cofre de segredos do repositório, com o nome `IG_TOKEN`; ela nunca entra em arquivo do site.
- Um robô do próprio GitHub (`.github/workflows/instagram.yml` e `tools/instagram.mjs`) roda de 6 em 6 horas, lê as publicações direto no Instagram e guarda as fotos dentro do site: pasta `img/insta` e lista em `insta.json`. As fotos passam a ser arquivos do site e continuam aparecendo mesmo que o Instagram fique fora do ar.
- A chave do Instagram vale 60 dias. O robô renova sozinho, duas vezes por semana. Se o Instagram devolver uma chave diferente na renovação, o robô guarda essa chave nova embaralhada (AES-256) em `tools/instagram.cofre`; ela só abre com o segredo `IG_TOKEN`. Por isso trate o `IG_TOKEN` como senha para sempre, mesmo depois de vencido.
- Não apague as pastas `.github` e `tools` ao enviar o site: sem elas o robô não existe. Sem o segredo `IG_TOKEN` o robô não faz nada.
- Para desligar: apague o segredo `IG_TOKEN`. Na rodada seguinte o robô tira as fotos do Instagram guardadas e a faixa volta às fotos do site. Outra forma é trocar `insta:{on:true}` por `insta:{on:false}` em `js/site.js`.
- Se o repositório ficar 60 dias sem nenhuma alteração, o GitHub pode desligar o agendamento e avisa por e-mail; é só reativar na aba Actions.

## Importante
- As alterações ficam salvas no aparelho onde foram feitas. Para valerem para todos os visitantes é preciso ligar a nuvem (bloco `NUVEM` em `js/site.js`).
- A página de configurações pede o login da equipe e publica as mudanças para todos os visitantes.
- O mapa é uma ilustração com o pin da logo; ao clicar abre o Google Maps no endereço.

## Para confirmar com o cliente
- Ingredientes ("o que vai") dos pratos e drinks: escritos a partir das fotos.
- Fotos e textos dos ambientes, principalmente o Salão.

## Novidades do modelo 7
- Idiomas: botões PT, EN e ES no topo. O site abre no idioma do aparelho do visitante. As traduções ficam em `js/i18n.js` (a chave é o texto em português). Texto novo digitado no painel aparece como foi escrito; para traduzir, acrescente a frase nesse arquivo.
- A mensagem de reserva vai sempre em português para a barraca.
- Aviso do dia e agenda de eventos (aba "Aviso e agenda"). Eventos passados somem sozinhos.
- Preço opcional em cada prato e drink.
- Espaços ocupados por data (aba "Espaços ocupados"): o espaço fica indisponível na reserva naquele dia.
- Dados para o Google e para o compartilhamento do link no `<head>` do `index.html`. Depois de definir o domínio, troque `img/tenda-laranja.jpg` em `og:image` pelo endereço completo (https://seudominio/...).
- Ao ligar no seu Supabase, lembre de guardar também: aviso, eventos, bloqueios e o preço dos itens.

## Efeitos do modelo 8 (só na página inicial)
Ficam em `css/fx.css` e `js/fx.js`, sem bibliotecas externas. Para voltar ao visual calmo do modelo 7, basta remover essas duas linhas do `index.html`.
Quem usa o aparelho com "reduzir movimento" ligado vê o site sem os efeitos.

## Cardápio completo (página `cardapio.html`)
É a mesma página do cardápio feita em separado, agora dentro do site: mesmo visual do cardápio impresso (papel, coqueiros, mar, kites, placa e o sol da logo), com caminho de volta para o Início e botão Reservar.

- Arquivos: `cardapio.html`, `css/cardapio.css`, `js/cardapio.js` e `js/dados.js`.
- **Itens, descrições e preços** ficam em `js/dados.js`, iguais aos do PDF (96 itens). Cada linha é `["NOME", "R$ 00,00", "descrição"]`. As traduções para inglês e espanhol ficam no mesmo arquivo, em `tr`.
- Os itens são só para leitura: o pedido é feito na barraca. Só as fotos ampliam.
- Busca (aceita sem acento e no plural), categorias que acompanham a rolagem, tamanho da letra, compartilhar, QR Code e o botão "Baixar cardápio agora" (`cardapio.pdf`).
- `cardapio.pdf` é o mesmo cardápio em páginas do tamanho da tela do celular (19 páginas), com as fotos dos pratos e drinks (sem fotos de pessoas), botão "Reservar mesa", Instagram, endereço e "Como chegar". Ele não se atualiza sozinho: depois de mudar item ou preço em `js/dados.js`, precisa ser gerado de novo.
- O QR Code fica na página do cardápio e abre direto na primeira categoria (Entradas), sem passar pela capa. A página inicial não tem mais QR Code.
- **Chamada do cardápio na página inicial** (depois dos pratos e drinks): título, a contagem de opções e as 11 partes do cardápio com o desenho de cada uma. Tocar em uma parte abre o cardápio direto nela; os botões "Ver cardápio online" e "Baixar cardápio" continuam ali. As partes e a contagem saem de `js/dados.js`, então acompanham qualquer mudança no cardápio. No computador as 11 ficam em uma linha, no tablet são 6 por linha e no celular a fileira rola de lado.
- O idioma escolhido vale para o site inteiro. Em inglês e espanhol o nome e a descrição traduzidos ficam em destaque e o português aparece menor embaixo.
- O nome da barraca no rodapé do cardápio segue o que estiver nas configurações (`admin.html`).
- Links úteis: `cardapio.html#opcoes` abre com o botão de baixar em destaque; `cardapio.html#peixes`, `#bebidas`, `#whiskies` etc. abrem direto na categoria.
- O QR Code é gerado sozinho com o endereço da página. Depois de publicar no domínio definitivo ele já aponta para lá e pode ser impresso para as mesas.
- A etiqueta "Pratos para 2 pessoas" vem do ícone de duas pessoas do cardápio impresso. Se não for esse o sentido, apague `duas:true` em `js/dados.js`.
- `css/menu.css` ficou só com os blocos de chamada do cardápio usados na página inicial e na de reservas.

## Sol
Em todo o site o sol é o da logo, com os raios na volta inteira (página inicial e cardápio).

## Menu do topo sempre visível

- O menu do topo fica fixo em todas as telas, mesmo rolando a página: no computador ele não some mais ao descer.
- Os botões "Cardápio" e "Reservar" (na página de reservas, "Cardápio" e "WhatsApp") aparecem sempre, também no celular e no tablet.
- No celular e no tablet, para tudo caber, o idioma virou um botão só com o idioma atual (PT); ao tocar, abre PT, EN e ES. No computador continua como antes, com os três lado a lado.
- O botão "Guardar minha mesa" do pé da tela continua como antes.

## Caranguejo do cardápio (versão 9)

O caranguejo segura a placa do cardápio, na página inicial e na de reservas. Tocar nele abre o cardápio. Tudo dele está em `js/caranguejo.js`; as frases em inglês e espanhol ficam em `js/i18n.js`.

- **Só aparece onde não cobre nada.** Antes de aparecer, ele confere a tela e só entra num lugar sem texto, sem foto e sem botão embaixo dele: um canto de baixo que esteja livre, ou o espaço vazio em cima de um título, de um botão ou de uma foto (de onde ele "sai de trás"). Se não houver lugar livre naquele momento, ele espera e aparece mais adiante.
- Se a pessoa rolar a página e algum texto ou foto chegar embaixo dele no canto, ele desce rápido para fora da tela e volta depois em outro lugar livre. Nos pousos em cima de títulos, botões e fotos, rolar a página faz ele voltar para trás deles na hora.
- O balão de fala vai para o lado (ou para cima) onde não cobre nada; se em todo lugar fosse cobrir, ele não fala, só faz o gesto. A placa só sobe se o espaço em cima dele estiver vazio, e o "x" de fechar só aparece onde não cobre nada.
- **No computador**, nos cantos livres, aparece de mansinho espiando ("Psiu!"), entra, finge que vai embora ("Brincadeira! Tô aqui!"), mostra a placa e fica oferecendo o cardápio ("Bateu fome? Me toca!"). No meio do tempo sai do canto para um pouso ou espia na beirada ("Achou!"). Depois de uns 40 segundos some e aparece do outro lado.
- **No celular e no tablet**, os cantos quase sempre têm texto ou foto embaixo, então ele faz visitas curtas nos espaços livres: sai de trás de um título e anda por cima das letras ("Licença, tô passando!"), sai de trás de uma foto ou de um botão, ou espia na beirada; depois vai embora e volta uns 7 a 12 segundos depois.
- **Fim da página ("Vem pra cá!")**: quando o "Vem pra cá!" aparece inteiro na tela, ele sai de trás do "V" e surfa por cima das letras, subindo e descendo com a onda do nome e inclinando o corpo nas subidas e descidas. Embaixo do logo ele mergulha atrás das letras (fica só a placa aparecendo) para não cobrir o logo, e sobe de novo no "cá!" ("Pegando onda!", "Te espero na praia!"). Acontece uma vez a cada chegada ao fim da página.
- Se ele estiver espiando e a pessoa passar o mouse ou tocar nele, ele anda para frente ("Oi! Quer ver o cardápio?"), se ali estiver livre; com ele à vista, o toque abre o cardápio.
- Reage à parte do site que a pessoa está olhando (ocasiões, ambientes, "Monte o seu dia", pratos, "E tem muito mais no cardápio", fotos, mapa) e incentiva quem está fazendo a reserva, sempre aparecendo no lugar livre mais perto do que ele está mostrando. Se não houver lugar livre, ele não aparece para aquela reação.
- O "x" redondo acima dele fecha o caranguejo ("Tá bom, tchau!"). Fechado, ele não aparece mais em nenhuma página durante aquela visita; numa nova visita, volta.
- Quem usa "reduzir movimento" no aparelho vê o caranguejo parado num canto livre; se nenhum canto estiver livre, ele fica escondido até ficar.
- Para tirar o caranguejo, apague a linha `<script src="js/caranguejo.js"></script>` do fim de `index.html` e de `reservar.html`.

## Cardápio em PDF: celular e computador

- `cardapio.pdf`: formato do celular (uma coluna, páginas do tamanho da tela).
- `cardapio-a4.pdf`: A4 deitado, com três colunas por página, capa com fotos dos pratos e a mesma arte do PDF do celular.
- O botão "Baixar cardápio" escolhe sozinho: em computador (tela grande com mouse) baixa o A4; no celular e no tablet, baixa o do celular.
- Logo abaixo das opções do topo e no rodapé fica a linha "Prefere outro formato?", que baixa o outro PDF (no computador oferece o do celular; no celular e no tablet, o A4 deitado). Assim a pessoa pode escolher.
- Os dois são gerados a partir de `js/dados.js`; se o cardápio mudar, os dois PDFs precisam ser gerados de novo.


## Publicação em cumbucobeach.com.br (dezembro de 2026)

- Este site substituiu o sistema de reservas antigo no repositório `barracacumbucobeach/cumbucobeach`. O antigo continua no histórico do GitHub (commit `ebdacd8`), caso seja preciso voltar.
- **Não apague** `CNAME` (é ele que liga o domínio cumbucobeach.com.br) nem `.nojekyll`.
- `ambientes.html`, `contato.html`, `localizacao.html`, `sucesso.html` e `politica-privacidade.html` existem só para levar os endereços antigos para as páginas novas.
- O painel antigo da equipe (`admin-login.html` e as páginas `admin-*`) não existe mais. No lugar dele ficou `reservas.html`.

### Área do administrador (link no rodapé do site)
Uma área só, com um login só. Tem três partes:

- **Reservas** (`reservas.html`): resumo do período (reservas, faltam confirmar, confirmadas, não compareceram, canceladas, pessoas esperadas), filtros por período, por dia, por área (Área, Tenda, Salão) e busca. A lista vem separada por dia. Em cada reserva dá para trocar a situação, abrir o WhatsApp do cliente, editar e excluir. "Baixar planilha" gera um CSV do que estiver na tela.
- **Configurações do site** (`admin.html`): cada aba explica o que muda e onde aparece no site. O que for mudado é publicado para todos os visitantes.
- **Usuários** (`admin.html#usuarios`): lista quem tem acesso, cria usuário novo e tira acesso.

### O que fica no Supabase
- **Reservas:** a página de reserva pede nome, WhatsApp (obrigatório) e e-mail (opcional). Abre o WhatsApp da barraca e, logo depois, grava a reserva pela função `registrar_reserva`.
- **Configurações do site:** ficam na tabela `configuracoes`, linha de `id` 2. Todo visitante lê; só a equipe logada grava.
- **Fotos enviadas pelas configurações:** vão para a pasta (bucket) `ambientes`, dentro de `site/`.
- Se o banco estiver em pausa ou fora do ar, o cliente não percebe: o WhatsApp abre do mesmo jeito e o site usa a última cópia das configurações guardada no aparelho, ou o conteúdo padrão.
- A ligação fica no bloco `BANCO`, em `js/site.js`. Com `url` vazio, nada é gravado nem lido do banco.

### Usuários da equipe
- O login pode ser um **e-mail** ou um **nome de usuário** (por exemplo: gerente, caixa), sempre com senha de pelo menos 8 caracteres. Por dentro, o nome de usuário vira um e-mail interno terminado em `@equipe.cumbucobeach.com.br`; ninguém precisa saber disso para usar.
- **Primeiro acesso:** enquanto não existe nenhum usuário, a tela de login da área do administrador mostra "Primeiro acesso" e deixa criar o primeiro usuário ali mesmo. Depois que ele existe, essa tela não aparece mais.
- Os outros usuários são criados e removidos na aba **Usuários**.
- Só quem está na tabela `equipe` vê as reservas e muda o site. Uma conta criada por fora, sem estar na equipe, não vê nada.
- O cadastro roda na função `equipe` do Supabase (Edge Functions), já publicada. O código dela está em `supabase/functions/equipe/index.ts`; se for publicada de novo pelo painel, deixe a opção "Verify JWT" desligada (a própria função confere o login).

### Projeto do Supabase
- Conta nova (organização `barracacumbucobeachreserva`), projeto `cumbucobeach-reservas`, endereço `https://zmxlpbkxfnfrrtruzbqj.supabase.co`, região São Paulo, criado em 07/12/2026. O projeto antigo (`czctzdqipmowgckicwhj`) não é mais usado pelo site.
- Tabelas: `reservas`, `configuracoes` (o site usa a linha de `id` 2) e `equipe`. Pasta de fotos: `ambientes`.
- `.github/workflows/manter-supabase-ativo.yml` consulta o banco a cada 3 dias, para o plano grátis não pausar o projeto.

### Link compartilhado
`img/compartilhar.jpg` (1200 x 630, com a logo) é a imagem que aparece quando o link do site é enviado no WhatsApp, Instagram ou Facebook. Título e descrição ficam nas linhas `og:` do começo de `index.html`, `reservar.html` e `cardapio.html`. O WhatsApp guarda a prévia antiga por um tempo; em link já enviado ela pode demorar a mudar.

## Segurança (dezembro de 2026)

O que está aplicado:
- **Política de segurança de conteúdo (CSP)** em todas as páginas: o navegador só roda scripts do próprio site e só conversa com o Supabase da barraca. Por isso não existe mais script escrito dentro das páginas: eles ficam em `js/pg/`. Ao criar página nova, copie as três linhas de segurança do começo do `index.html` e coloque os scripts em arquivos.
- `js/seguro.js` impede o site de ser aberto dentro de outra página (golpe de clique escondido).
- **Banco:** visitante só consegue enviar reserva (por uma função que confere cada campo) e ler as configurações do site. Reservas, contatos e usuários só aparecem para quem está logado e faz parte da equipe.
- **Limites contra enxurrada de pedidos:** 6 reservas por hora por telefone, 120 por hora e 600 por dia no site inteiro. Acima disso o registro no banco é recusado, mas o WhatsApp continua funcionando.
- **Histórico:** toda alteração ou exclusão de reserva guarda uma cópia de como ela estava e de quem mexeu (tabela `privado.historico_reservas`, fora do alcance do site). Serve para recuperar algo apagado por engano ou por má-fé.
- **Fotos enviadas:** só JPG, PNG ou WebP, até 5 MB, e só pela equipe.
- **Função de usuários (`equipe`):** só aceita chamadas vindas de cumbucobeach.com.br, confere o login e a equipe em toda ação e não mostra erro interno.
- **Senha:** cada usuário troca a própria em Usuários, "Trocar a minha senha".
- **Política de privacidade** em `politica-privacidade.html`, com link na reserva e no rodapé.
- Nenhuma senha ou chave secreta fica no site nem no repositório. A chave que aparece em `js/site.js` é a pública, feita para ficar no navegador.

O que depende do dono das contas (não dá para fazer pelo site):
1. **Supabase › Authentication › Sign In / Providers:** desligar "Allow new users to sign up". Os usuários continuam sendo criados pela aba Usuários.
2. **Verificação em duas etapas** nas contas do GitHub, do Supabase e do Gmail usado nelas.
3. **GitHub › Settings › Pages:** conferir se "Enforce HTTPS" está marcado.
4. **Opcional, contra ataque para derrubar o site:** colocar o domínio atrás do Cloudflare (plano grátis).
