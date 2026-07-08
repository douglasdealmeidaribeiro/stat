# Estatística para Tomada de Decisão Empresarial

Portal educacional estático em HTML, CSS e JavaScript puro, pronto para abrir localmente ou publicar no GitHub Pages.

## Estrutura

- `index.html`: página inicial.
- `curso.html`: apresentação e trilha do curso.
- `pages/`: 12 aulas, uma por tópico do conteúdo programático.
- `exercicios.html`: exercícios gerais por módulo.
- `projeto-final.html`: proposta de projeto final com base fictícia.
- `data/projeto-vendas.csv`: base empresarial fictícia para análise.
- `assets/js/estatistica.js`: funções estatísticas reutilizáveis.
- `assets/js/simuladores.js`: simuladores interativos das aulas.
- `assets/js/main.js`: navegação, conteúdo das aulas e montagem das páginas.
- `assets/css/`: estilos principais e responsivos.

## Como usar localmente

Abra `index.html` diretamente no navegador. O projeto usa caminhos relativos e não exige backend, banco de dados ou instalação de servidor local.

Alguns gráficos usam Chart.js via CDN nas páginas de aula. Se estiver offline, os cálculos e tabelas continuam funcionando, mas os gráficos dependentes da CDN podem não renderizar.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie todos os arquivos deste diretório para a branch `main`.
3. No GitHub, acesse `Settings > Pages`.
4. Em `Build and deployment`, selecione `Deploy from a branch`.
5. Escolha `main` e a pasta `/root`.
6. Salve e aguarde a URL do GitHub Pages.

## Conteúdo implementado

O portal contém páginas específicas para:

1. Dados e Classificação das Variáveis
2. Distribuições de Frequências
3. Principais Tipos de Gráficos
4. Medidas de Estatística Descritiva
5. Correlação e Regressão Linear Simples
6. Introdução à Probabilidade
7. Distribuições Discretas de Probabilidade
8. Distribuições Contínuas de Probabilidade
9. Amostragem
10. Estimativa por Intervalos
11. Testes de Hipóteses
12. Determinação do Tamanho da Amostra

Cada aula possui objetivo, explicação, exemplos empresariais, fórmulas, passo a passo, exercícios, simulador, interpretação e navegação entre aulas.

## Observação sobre reorganização

A pasta estava vazia no início da implementação, então não houve conflito com arquivos antigos nem conteúdo reaproveitado.
