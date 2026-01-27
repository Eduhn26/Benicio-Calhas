# Lógica de Orçamentos -- Benicio Calhas

Este documento descreve, de forma resumida, a **regra de negócio** do
motor de cálculo de orçamentos do sistema Benicio Calhas.

------------------------------------------------------------------------

## Objetivo

Calcular orçamentos de serviços de calhas aplicando: - regras diferentes
por tipo de serviço - perda de material - arredondamento de metragem -
valor mínimo de cobrança

------------------------------------------------------------------------

## Estrutura de Entrada (exemplo)

``` json
{
  "serviceType": "RUFO",
  "measurements": { "meters": 10 },
  "pricing": { "pricePerMeter": 45 }
}
```

-   `serviceType`: tipo do serviço (RUFO, CALHA, PINGADEIRA, CONDUTOR,
    ACESSORIO)
-   `measurements`: medidas necessárias para o cálculo
-   `pricing`: valor unitário do serviço

------------------------------------------------------------------------

## Regras Globais de Cálculo

Todos os serviços seguem o mesmo fluxo:

1.  Validar os dados de entrada

2.  Calcular a quantidade base (metros ou unidades)

3.  Aplicar perda:

        quantidade = base * (1 + perda)

4.  Aplicar arredondamento (se existir)

5.  Calcular o valor final

6.  Aplicar valor mínimo de cobrança (se existir)

------------------------------------------------------------------------

## Defaults por Tipo de Serviço

  Serviço      Unidade   Perda   Arredondamento
  ------------ --------- ------- ----------------
  RUFO         m         5%      0.5 m
  CALHA        m         3%      1 m
  PINGADEIRA   m         2%      0.5 m
  CONDUTOR     m         0%      1 m
  ACESSORIO    un        0%      ---

------------------------------------------------------------------------

## Saída do Cálculo (exemplo)

``` json
{
  "quote": {
    "serviceType": "RUFO",
    "unitLabel": "m",
    "breakdown": {
      "baseQty": 10,
      "finalQty": 11,
      "unitPrice": 45,
      "total": 495
    }
  }
}
```

------------------------------------------------------------------------

## Observação

As regras descritas neste arquivo representam a **fonte de verdade do
cálculo**.\
Sempre que a lógica mudar, este documento deve ser atualizado junto com
o código.
