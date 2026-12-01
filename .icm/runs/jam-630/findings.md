# Findings jam-630

- A validated professional who owes the fee still gets the urgent request e-mail and the daily digest (`src/lib/demandes/`, `src/app/api/cron/demandes-digest/`), and her public profile still shows in the search (`src/lib/recherche/professionals.ts`, `valide` only). The links of the e-mails send her to her home and its fee block. The spec gates her space only. Ask Jamie if the e-mails and the search must also wait for the fee.
