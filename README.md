# Caderno de Matemática

Aplicação web offline, criada para praticar matemática em sessões breves. Sem dependências, API, cadastro ou banco externo.

## Conteúdo

168 questões autorais em 11 módulos, com quatro ou cinco alternativas embaralhadas. As 132 questões originais seguem a ementa MAT-02. As 36 novas são situações-problema e exercícios baseados em itens do ENEM (24), da Unicamp (9) e da Fuvest (3). A referência ao caderno oficial aparece após responder. As resoluções são exibidas apenas em tentativas erradas.

## Execução

Abra index.html para testar localmente. Para testar o Service Worker, sirva os arquivos por HTTPS ou localhost. O modo offline exige que a primeira visita carregue e instale todos os recursos.

`node test.cjs` verifica a estrutura do banco, as resoluções, as referências e a compatibilidade das sessões, da revisão, do XP e dos backups. Esses testes não equivalem a uma revisão matemática independente de todos os gabaritos.

## GitHub Pages

Publique o conteúdo desta pasta na raiz de um repositório público. Em Settings → Pages, selecione Deploy from a branch, a branch principal e / (root). Abra o endereço fornecido pelo Pages no Safari, use Compartilhar → Adicionar à Tela de Início e abra como aplicativo web.

## Progresso

Dados salvos no armazenamento local do dispositivo. A exportação de JSON permite backup e importação manual, substituindo o progresso local após confirmação. Não existe sincronização automática entre dispositivos.

Não confundir contagem de XP ou taxa de acertos em múltipla escolha com domínio matemático consolidado.
