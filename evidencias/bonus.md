# Bônus: latência da API de eCommerce

O teste usou a API oficial do professor em `http://localhost:3000`. As duas requests foram válidas:

| Método e rota | Parâmetros | Status esperado |
|---|---|---:|
| `GET /products` | `category=Computers&page=1&limit=10` | 200 |
| `GET /search/products` | `q=Notebook&page=1&limit=10` | 200 |

O enunciado define média de até 400 ms e erros de até 1%.

## Resultados registrados

| Modelo | Carga | `/products` média | `/search/products` média | Erros HTTP | Checks |
|---|---|---:|---:|---:|---:|
| Fechado | Até 150 VUs, 70 s | 2,09 s | 2,11 s | 0% | 100% |
| Aberto | 32 iterações/s, 45 s | 779,82 ms | 1,86 s | 0% | 100% |

As duas rotas passaram de 400 ms. Não houve erros HTTP. Os checks foram todos aprovados.

## Evidências

- [Dashboard do modelo fechado](../reports/modelo-fechado.html)
- [Dashboard do modelo aberto](../reports/modelo-aberto.html)
- [Log fechado](modelo-fechado.log)
- [Log aberto](modelo-aberto.log)
- [Script aberto usado na execução](scripts-executados/modelo-aberto.js)
- [Script fechado usado na execução](scripts-executados/modelo-fechado.js)

Os logs e dashboards foram gerados com thresholds estritos (`<`). Os scripts atuais usam `<=`, limite inclusivo. Os valores registrados estão acima de 400 ms e em 0% de erros; a conclusão é a mesma.
