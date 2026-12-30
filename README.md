# Caderno de Matemática

Aplicação web offline, criada para praticar matemática em sessões breves. Sem dependências, API, cadastro ou banco externo.

## Conteúdo

132 questões autorais fixas: 12 por módulo da ementa MAT-02, 4 por dificuldade, com alternativas A–D embaralhadas. Os formatos usam situações contextualizadas, exercícios matemáticos e temas derivados da Lista Sniper. Não reproduzem questões oficiais do ENEM.

## Execução

Abra index.html para testar localmente. Para testar o Service Worker, sirva os arquivos por HTTPS ou localhost. O modo offline exige que a primeira visita carregue e instale todos os recursos.

`node test.cjs` executa os testes estruturais, de seleção, revisão, XP e backup. As respostas foram elaboradas juntamente com os enunciados; esses testes não equivalem a uma revisão matemática independente de todos os gabaritos.

## GitHub Pages

Publique o conteúdo desta pasta na raiz de um repositório público. Em Settings → Pages, selecione Deploy from a branch, a branch principal e / (root). Abra o endereço fornecido pelo Pages no Safari, use Compartilhar → Adicionar à Tela de Início e abra como aplicativo web.

## Progresso

Dados salvos no armazenamento local do dispositivo. A exportação de JSON permite backup e importação manual, substituindo o progresso local após confirmação. Não existe sincronização automática entre dispositivos.

Não confundir contagem de XP ou taxa de acertos em múltipla escolha com domínio matemático consolidado.
