# Testes de performance com k6

Projeto para testar a [API de eCommerce do professor](https://github.com/tiagotaq/ecommerce_performance_lab_api). A API não faz parte desta entrega; use o repositório oficial.

## Preparar e executar

Requisitos: Node.js, npm e k6.

Clone e inicie a API oficial em um terminal:

```powershell
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git api
cd api
npm install
npm start
```

Em outro terminal, na raiz do projeto:

```powershell
$env:BASE_URL = 'http://localhost:3000'
k6 run tests/modelo-fechado.js
k6 run tests/modelo-aberto.js
```

Para uma checagem curta, defina `$env:SMOKE = '1'` antes de executar.

## Gerar outros dashboards

Os relatórios originais estão em `reports/`. Para não sobrescrevê-los, estes comandos criam novos arquivos com data e hora no nome:

```powershell
$env:BASE_URL = 'http://localhost:3000'
$env:K6_WEB_DASHBOARD = 'true'
$env:K6_WEB_DASHBOARD_PERIOD = '2s'
$tag = Get-Date -Format 'yyyyMMdd-HHmmss'
$env:K6_WEB_DASHBOARD_EXPORT = "reports/modelo-fechado-repro-$tag.html"
k6 run tests/modelo-fechado.js

$tag = Get-Date -Format 'yyyyMMdd-HHmmss'
$env:K6_WEB_DASHBOARD_EXPORT = "reports/modelo-aberto-repro-$tag.html"
k6 run tests/modelo-aberto.js
```

## Os 13 requisitos

| # | Onde foi aplicado |
|---|---|
| 1. Ramp-up e ramp-down | `tests/modelo-fechado.js`: stages sobem de 0 a 150 VUs e depois descem. |
| 2. Think time | `sleep(0.2)` no modelo fechado. O aberto não usa pausa. |
| 3. Checks | Cadastro, login, perfil e respostas 200 com lista de produtos. |
| 4. Thresholds | Nos dois scripts, média `<=400 ms` e erros `<=1%` por endpoint. |
| 5. Dados únicos | `setup()` cria e-mail com data e sufixo aleatório. |
| 6. Reuso de resposta | O token do login é usado em `getProfile()`. |
| 7. Variáveis de ambiente | `__ENV.BASE_URL` tem endereço local padrão; `SMOKE` ativa a carga curta. |
| 8. Data driven | `fixtures/consultas.json` é lido por `SharedArray`. |
| 9. Setup | `setup()` cadastra e autentica um usuário antes da carga. |
| 10. Métricas próprias | Trend de duração, Rate de erros e Counter de requests, com tags por endpoint. |
| 11. Modelo fechado | `ramping-vus` em `tests/modelo-fechado.js`. |
| 12. Modelo aberto | `constant-arrival-rate` em `tests/modelo-aberto.js`; 32 iterações/s, duas requests por iteração. |
| 13. Modularização | `helpers/requests.js` reúne as requests; `fixtures/` guarda os dados. |

## Resultados registrados

| Modelo | Iterações | Requests | `/products` média | `/search/products` média | Erros HTTP |
|---|---:|---:|---:|---:|---:|
| Fechado, até 150 VUs | 2.691 | 5.384 | 2,09 s | 2,11 s | 0% |
| Aberto, 32 iterações/s | 1.441 | 2.884 | 779,82 ms | 1,86 s | 0% |

Os checks passaram em 100%. As duas rotas passaram de 400 ms. Os thresholds de duração, portanto, falharam; os erros ficaram em 0%.

Os logs e dashboards refletem os scripts usados nas execuções, arquivados em `evidencias/scripts-executados/`. Esses scripts usavam `<`. Os scripts atuais usam `<=`, conforme os limites inclusivos do enunciado. As durações observadas passaram de 400 ms e a taxa de erros foi 0%, então essa correção não muda o resultado.

O relatório do bônus está em [`evidencias/bonus.md`](evidencias/bonus.md).
