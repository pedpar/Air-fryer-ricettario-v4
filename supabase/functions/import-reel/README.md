# Edge Function: import-reel

Endpoint previsto per l'importazione AI. Non è ancora collegato a un provider AI.

Input previsto (utente autenticato): `family_id` e uno tra `reel_url` oppure `storage_path` del video caricato.

Flusso obbligatorio:
1. Verificare JWT e appartenenza a `family_id`.
2. Se URL Instagram non accessibile, chiedere caricamento video; non tentare bypass di login/DRM o restrizioni.
3. Estrarre trascrizione e segnali visivi tramite provider autorizzato.
4. Produrre JSON strutturato con ingredienti, quantità, passaggi, tempi, temperatura, porzioni, confidenza e campi stimati.
5. Validare sicurezza alimentare e adattamento alla Moulinex EZ8328F0; i tempi restano indicativi.
6. Salvare la ricetta con `review_status='needs_review'` e generare immagine originale in Storage.
7. Solo dopo approvazione di un membro autorizzato, impostare `review_status='approved'` per renderla visibile a tutta la famiglia.

Non esporre mai chiavi AI nel browser. Applicare limiti di dimensione/durata, rate limit, logging senza dati sensibili e cancellazione del video sorgente secondo la retention scelta.
