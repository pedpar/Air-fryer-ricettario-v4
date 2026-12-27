/* Air Fry Gourmet - Supabase Auth bootstrap.
 * Questo modulo gestisce autenticazione e lettura dell'appartenenza familiare.
 * Non contiene chiavi segrete. Le chiavi publishable sono protette da RLS.
 */
(() => {
  const cfg = window.AFG_SUPABASE_CONFIG || {};
  const ready = cfg.url && cfg.publishableKey &&
    !cfg.url.includes('INCOLLA_') && !cfg.publishableKey.includes('INCOLLA_');
  const $ = (s) => document.querySelector(s);
  const status = $('#accountStatus');
  const panel = $('#accountPanel');
  const form = $('#accountForm');
  const message = $('#accountMessage');
  const signInBtn = $('#signInBtn');
  const signUpBtn = $('#signUpBtn');
  const signOutBtn = $('#signOutBtn');
  let client = null;

  function say(text, bad=false) {
    if (!message) return;
    message.textContent = text;
    message.style.color = bad ? '#a12b25' : '';
  }
  function showPanel(show=true) {
    if (panel) panel.hidden = !show;
  }
  function setStatus(text) { if (status) status.textContent = text; }

  if (!ready || !window.supabase?.createClient) {
    setStatus('Modalità locale · collegamento Supabase da configurare');
    if (signInBtn) signInBtn.disabled = true;
    if (!ready || !window.supabase?.createClient) {
    const configMissing = !ready;
    const libraryMissing = !window.supabase?.createClient;

    setStatus(
      configMissing
        ? 'Modalità locale · configurazione Supabase mancante'
        : 'Modalità locale · libreria Supabase non caricata'
    );

    if (signOutBtn) signOutBtn.hidden = true;
    if (signInBtn) signInBtn.disabled = true;
    if (signUpBtn) signUpBtn.disabled = true;

    showPanel(true);

    say(
      configMissing
        ? 'Completa supabase-config.js con Project URL e Publishable key.'
        : 'La libreria Supabase non è stata caricata. Controlla la connessione e il caricamento CDN.'
    );

    return;
  }

  client = window.supabase.createClient(cfg.url, cfg.publishableKey);
  window.AFG_SUPABASE = client;

  async function refresh() {
    const { data: { session }, error } = await client.auth.getSession();
    if (error) { setStatus('Errore di sessione'); say(error.message, true); return; }
    if (!session) {
  setStatus('Non hai effettuato l’accesso');
  say('Inserisci la tua e-mail e la password per accedere.');
  showPanel(true);
  return;
}
    }
    const { data: memberships, error: memberError } = await client
      .from('family_members').select('family_id, role').eq('user_id', session.user.id);
    if (memberError) {
      setStatus('Accesso effettuato · verifica famiglia necessaria');
      say('Account riconosciuto, ma non è stato possibile leggere l’appartenenza familiare: ' + memberError.message, true);
      showPanel(true);
      return;
    }
    if (!memberships || memberships.length === 0) {
      setStatus('Accesso effettuato · nessuna famiglia associata');
      say('L’account è autenticato, ma non risulta ancora associato a una famiglia.');
      showPanel(true);
      return;
    }
    const familyIds = memberships.map(m => m.family_id);
    const { data: families, error: familyError } = await client
      .from('families').select('id, name').in('id', familyIds);
    if (familyError) {
      setStatus('Accesso effettuato · famiglia non leggibile');
      say('Non riesco a leggere i dati della famiglia: ' + familyError.message, true);
      showPanel(true);
      return;
    }
    const family = families?.[0];
    window.AFG_FAMILY = family || null;
    window.AFG_USER = session.user;
    setStatus(family ? `Connesso: ${session.user.email} · ${family.name}` : `Connesso: ${session.user.email}`);
    say('Accesso completato. La connessione account/famiglia è attiva. La sincronizzazione di ricette e spesa sarà collegata nel passaggio successivo.');
    showPanel(false);
  }

  signInBtn?.addEventListener('click', async () => {
    const email = $('#accountEmail').value.trim();
    const password = $('#accountPassword').value;
    if (!email || !password) return say('Inserisci e-mail e password.', true);
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) return say(error.message, true);
    await refresh();
  });
  signUpBtn?.addEventListener('click', async () => {
    const email = $('#accountEmail').value.trim();
    const password = $('#accountPassword').value;
    if (!email || password.length < 8) return say('Inserisci un’e-mail e una password di almeno 8 caratteri.', true);
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) return say(error.message, true);
    if (!data.session) return say('Registrazione inviata. Controlla la posta e conferma l’indirizzo e-mail, poi accedi.');
    await refresh();
  });
  signOutBtn?.addEventListener('click', async () => {
    const { error } = await client.auth.signOut();
    if (error) return say(error.message, true);
    window.AFG_USER = null; window.AFG_FAMILY = null;
    await refresh();
  });
  client.auth.onAuthStateChange(() => { refresh(); });
  refresh();
})();
