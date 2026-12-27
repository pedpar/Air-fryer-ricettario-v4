# Air Fry Gourmet v4 — base progetto

Questa è la base aggiornata del ricettario illustrato, con specifica tecnica e schema per passare da prototipo statico a servizio familiare condiviso.

## Decisioni di prodotto
- Accesso familiare con inviti individuali via e-mail e account personali.
- Ricettario e ricette importate dai Reel condivisi con tutti i membri autorizzati della famiglia.
- Preferiti e preferenze personali per singolo account.
- Lista della spesa convertita in articoli acquistabili, con confezione suggerita e supermercato scelto liberamente per ogni articolo (Coop, Interspar, Lidl).
- Le importazioni Reel devono creare una bozza strutturata; un membro la controlla e la pubblica nell'archivio comune.
- Ricette in italiano, porzioni base 3, Moulinex EZ8328F0 da 7 L; tempi indicativi e verifiche di sicurezza sempre esplicite.

## Contenuto incluso
- `index.html`, `style.css`, `app.js`: interfaccia statica esistente del ricettario.
- `recipes.json`: 30 ricette iniziali.
- `assets/`: immagini locali del progetto.
- `supabase/migrations/`: schema SQL iniziale per account, famiglia, ricette condivise, prodotti della spesa e righe della spesa.
- `supabase/functions/import-reel/`: scheletro protetto dell'endpoint di importazione; richiede configurazione e collegamento a un provider AI.
- `.env.example`: nomi delle variabili richieste, senza segreti.

## Stato: base tecnica, non ancora servizio online
Questo ZIP **non contiene credenziali, progetto Supabase, chiavi AI, né un importatore Instagram già operativo**. Non pubblicarlo come se le funzioni cloud fossero già attive. L'attuale interfaccia statica conserva alcune funzioni locali del prototipo; autenticazione, sincronizzazione famigliare, analisi AI dei Reel e cataloghi/prezzi supermercati richiedono il collegamento ai servizi descritti sotto.

## Architettura prevista
- Frontend: GitHub Pages o Vercel.
- Backend e database: Supabase (Auth, Postgres, Storage, Edge Functions).
- AI: provider scelto e configurato lato server; la chiave non va mai inserita nel browser o in GitHub.
- Instagram: il link da solo potrebbe non essere accessibile; prevedere caricamento diretto del video come alternativa. Rispettare diritti, privacy e condizioni della piattaforma.

## Avvio locale del solo prototipo
Apri `index.html` in un browser oppure usa un server statico locale. In questa modalità i dati non sono condivisi tra dispositivi.

## Passi per attivare la versione online
1. Creare un progetto Supabase e configurare Auth con inviti e-mail.
2. Applicare `supabase/migrations/0001_initial_schema.sql`.
3. Configurare le policy RLS e verificare che gli utenti possano leggere solo le famiglie di cui sono membri.
4. Configurare Storage privato per video originali e immagini generate, con policy per famiglia.
5. Implementare e distribuire la Edge Function `import-reel`, collegando il provider AI e le variabili segrete.
6. Implementare il parser/normalizzatore della lista della spesa e, se disponibili, integrare cataloghi verificati dei supermercati. In assenza di catalogo, mostrare confezioni suggerite come stime, non come prodotti/prezzi confermati.
7. Collegare il frontend a Supabase, testare inviti, ruoli, sincronizzazione, importazioni, cancellazione e sicurezza.
8. Pubblicare il frontend e condividere il link con la famiglia.

## Regole per la lista della spesa
Un ingrediente culinario non equivale automaticamente a un prodotto commerciale. Esempio: `sale q.b.` può diventare `sale marino fino, confezione suggerita 500 g, 1 confezione`, ma la confezione è una proposta modificabile. Non inventare marca, disponibilità o prezzo. Raggruppare ingredienti equivalenti e calcolare le confezioni in base alle quantità totali delle ricette selezionate.

## Importazione Reel
L'AI deve estrarre ciò che è osservabile, distinguere dati espliciti da stime, chiedere conferma quando un passaggio essenziale è incerto, adattare dosi e cottura, generare una scheda e un'immagine coerenti. La pubblicazione nell'archivio condiviso avviene solo dopo revisione/approvazione.
