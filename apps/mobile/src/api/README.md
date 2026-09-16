# Ugovor sa bekendom

`openapi.json` je **kopija** dokumenta iz `complete-athlete-api` (`schema/openapi.json`), a
`schema.d.ts` je iz njega generisan. Oba su u repou namerno: aplikacija se gradi bez bekenda, a
zastarelost se vidi kao razlika u gitu umesto da se otkrije u radu.

Osvežavanje:

```
pnpm api:types                          # susedni repo na ../../../complete-athlete-api
API_REPO=/putanja/do/repoa pnpm api:types
```

Bekend čuva dokument tačnim kroz `pnpm openapi:check` u svom CI-ju, pa razlika ovde znači da je
aplikacija zaostala, nikad da je dokument pogrešan.
