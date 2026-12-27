# Air Fry Gourmet v4 — pacchetto di collegamento Supabase (fase 1)

Questo aggiornamento aggiunge la schermata di accesso e il client Supabase al prototipo esistente. Mantiene le 30 ricette JSON e le funzioni locali già presenti.

## Importante: stato reale
- Il pacchetto prepara autenticazione e lettura dell'appartenenza familiare.
- Non sincronizza ancora ricette, preferiti, menu o lista della spesa con il cloud. Queste funzioni richiedono un successivo aggiornamento del codice applicativo.
- L'importazione AI dei Reel non è ancora operativa: richiede una Edge Function, un provider AI e chiavi segrete conservate lato server.
- Non è configurata alcuna integrazione con cataloghi o prezzi reali Coop, Interspar o Lidl.

## Configurazione dal repository GitHub
1. Apri `supabase-config.js`.
2. Sostituisci `INCOLLA_QUI_IL_PROJECT_URL` con il Project URL del tuo progetto Supabase.
3. Sostituisci `INCOLLA_QUI_LA_PUBLISHABLE_KEY` con la Publishable key (`sb_publishable_...`) del medesimo progetto.
4. Salva con Commit changes.
5. Apri il sito pubblicato e prova l'accesso con l'utente già creato in Supabase.

La Publishable key è destinata all'uso nel browser, ma tutte le tabelle esposte devono avere RLS correttamente configurata. Non inserire mai `service_role`, `sb_secret`, password database o chiavi di provider AI in questo file o in GitHub.

## Database già creato
L'utente ha già eseguito manualmente uno schema SQL nel proprio progetto Supabase e ha creato un record famiglia/membership. **Non eseguire automaticamente né rieseguire la migrazione inclusa**: il database già esistente potrebbe avere nomi/policy differenti. Prima di aggiungere altre migrazioni occorre confrontare lo schema effettivo.

## File principali
- `index.html`, `style.css`, `app.js`, `recipes.json`, `assets/`: prototipo e ricettario.
- `supabase-config.js`: configurazione locale del client (contiene solo URL e publishable key).
- `supabase-config.example.js`: modello senza credenziali.
- `auth.js`: accesso/registrazione e lettura della membership.
- `supabase/migrations/0001_initial_schema.sql`: schema di riferimento, non da eseguire sul progetto già inizializzato senza verifica.

## Privacy e sicurezza
L'accesso è basato su Supabase Auth. Le policy RLS sono il vero confine di sicurezza; non considerare sufficiente nascondere elementi nell'interfaccia. Gli inviti via e-mail e i ruoli di famiglia dovranno essere completati tramite una funzione server sicura, non esponendo la chiave service role nel browser.
