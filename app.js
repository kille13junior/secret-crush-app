const people = [
  { id: "camille", name: "Camille D.", initials: "C", note: "Dans ton cercle fictif", color: "avatar-rose", mutual: true },
  { id: "noemie", name: "Noémie L.", initials: "N", note: "Amie d'une amie", color: "avatar-lilac", mutual: false },
  { id: "ines", name: "Inès R.", initials: "I", note: "Croisée au café", color: "avatar-peach", mutual: false },
  { id: "theo", name: "Théo M.", initials: "T", note: "Dans ton cercle fictif", color: "avatar-sky", mutual: false }
];

const state = {
  view: "crush",
  query: "",
  selected: new Set(),
  tone: "Tendre",
  context: "",
  generatedMessage: "Salut Camille ! Je repensais à notre discussion sur les petits cafés du quartier… Tu aurais une adresse à me conseiller pour ce week-end ? ☕",
  answered: false,
  answer: "",
  memories: [
    { title: "Notre balade au bord de l'eau", date: "14 octobre", icon: "🌊" },
    { title: "Le café où on a parlé des heures", date: "2 novembre", icon: "☕" }
  ],
  dates: [{ title: "Dîner chez Pasta Loca", when: "Vendredi · 19 h 30", icon: "🍝", date: new Date(Date.now() + 2 * 86400000).toISOString() }],
  chatStarted: false
};

const viewRoot = document.querySelector("#view-root");
const pageLabel = document.querySelector("#page-label");
const titles = { crush: "Crush secret", coach: "Coach de messages", match: "Crush mutuel", space: "Notre espace" };

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function avatar(person, extra = "") {
  return `<span class="avatar ${person.color || ""} ${extra}" aria-hidden="true">${escapeHTML(person.initials)}</span>`;
}

function renderCrush() {
  const filteredPeople = people.filter((person) => `${person.name} ${person.note}`.toLowerCase().includes(state.query.toLowerCase()));
  const rows = filteredPeople.map((person) => {
    const active = state.selected.has(person.id);
    return `<div class="person-row">
      ${avatar(person)}
      <div class="person-info"><strong>${escapeHTML(person.name)} <span class="person-lock" aria-label="Identité masquée">🔒</span></strong><small>${escapeHTML(active ? "Ajouté·e à ta liste secrète" : person.note)}</small></div>
      <button class="switch" type="button" role="switch" aria-checked="${active}" aria-label="${active ? "Retirer" : "Ajouter"} ${escapeHTML(person.name)}" data-toggle-person="${person.id}"></button>
    </div>`;
  }).join("");
  return `<div class="page-heading"><p class="eyebrow">Un premier pas, tout en douceur</p><h1>Un crush en secret <span aria-hidden="true">♡</span></h1><p>Ajoute quelqu'un qui te plaît. Ton identité reste cachée, sauf si le sentiment est partagé.</p></div>
    <div class="content-grid two-columns">
      <div class="stack">
        <section class="privacy-banner"><div class="privacy-icon" aria-hidden="true">🔐</div><div><h2>Ton secret est bien gardé</h2><p>La personne ne saura pas qui l'a ajoutée. En mode démo, rien n'est envoyé ni recherché en dehors de cette page.</p></div></section>
        <section class="card card-pad">
          <div class="section-heading"><div><h2>Qui fait battre ton cœur ?</h2><p>Choisis un profil fictif pour essayer.</p></div><span class="count-label">${state.selected.size} ajouté${state.selected.size === 1 ? "" : "s"}</span></div>
          <label class="search-box"><span aria-hidden="true">⌕</span><input id="people-search" type="search" value="${escapeHTML(state.query)}" placeholder="Rechercher un prénom fictif…" autocomplete="off" aria-label="Rechercher un profil fictif"></label>
          <div class="people-list">${rows || `<p class="empty-state">Aucun profil démo ne correspond à « ${escapeHTML(state.query)} ».</p>`}</div>
          <form class="inline-form" id="add-demo-person"><input name="name" maxlength="24" placeholder="Ajouter un profil test" aria-label="Nom de profil test" required><button class="button button-outline" type="submit">+ Créer</button></form>
          <button class="button button-primary button-block" type="button" data-action="save-crush">Garder mon choix secret <span aria-hidden="true">→</span></button>
          <p class="small-note">Aucun vrai contact, numéro de téléphone ou compte n'est consulté. Profils inventés pour cette démonstration.</p>
        </section>
      </div>
      <aside class="stack">
        <section class="card card-pad"><div class="section-heading"><div><h2>Comment ça marche</h2><p>Simple, discret, sans pression.</p></div></div>
          <div class="match-details">
            <div class="detail-row"><span aria-hidden="true">🤫</span><div><strong>Un ajout reste anonyme</strong><small>Le profil fictif reçoit seulement un signal neutre.</small></div></div>
            <div class="detail-row"><span aria-hidden="true">💞</span><div><strong>Un match ? C'est réciproque.</strong><small>Dans la démo, Camille est le profil de match prédéfini.</small></div></div>
            <div class="detail-row"><span aria-hidden="true">🌷</span><div><strong>À ton rythme</strong><small>Essaie le coach de messages, ou explore les autres écrans.</small></div></div>
          </div>
        </section>
        <section class="card card-pad"><p class="eyebrow">Petit rappel</p><h2 style="font-size:16px;margin-bottom:8px">La vraie vie, avec douceur.</h2><p style="margin:0;color:var(--muted);font-size:12px;line-height:1.6">Ce prototype ne contacte personne. Garde toujours le respect et le consentement au cœur de tes échanges.</p></section>
      </aside>
    </div>`;
}

function renderCoach() {
  const tones = ["Tendre", "Drôle", "Décontracté", "Attentionné"];
  const chips = ["Lancer la conversation", "Faire un compliment", "Question profonde"];
  return `<div class="page-heading"><p class="eyebrow">Les mots justes, sans pression</p><h1>Un petit coup de pouce ✨</h1><p>Choisis une intention, donne un peu de contexte : on te propose une idée à personnaliser.</p></div>
    <div class="content-grid coach-layout">
      <section class="card card-pad">
        <div class="section-heading"><div><h2>À toi de jouer</h2><p>Ce générateur fonctionne localement avec des exemples.</p></div></div>
        <span class="field-label">Quel ton te ressemble ?</span>
        <div class="tone-list" role="group" aria-label="Choisir le ton du message">${tones.map((tone) => `<button class="tone-option ${state.tone === tone ? "active" : ""}" type="button" data-tone="${tone}" aria-pressed="${state.tone === tone}">${tone}</button>`).join("")}</div>
        <label class="field-label" for="message-context">Le contexte (facultatif)</label>
        <textarea id="message-context" maxlength="180" placeholder="Ex. On a parlé de randonnée et de notre café préféré…">${escapeHTML(state.context)}</textarea>
        <button class="button button-primary button-block" type="button" data-action="generate-message"><span aria-hidden="true">✳</span> Me donner une idée</button>
        <div class="message-result"><p class="result-label"><span aria-hidden="true">✧</span> Une idée à toi de reprendre</p><p class="result-message" id="generated-message">${escapeHTML(state.generatedMessage)}</p><button class="button button-outline" type="button" data-action="copy-message">Copier le message</button></div>
      </section>
      <aside class="stack">
        <section class="card card-pad"><div class="section-heading"><div><h2>Par où commencer ?</h2><p>Quelques pistes pour trouver l'inspiration.</p></div></div><div class="quick-chips">${chips.map((chip) => `<button class="chip" type="button" data-prompt="${chip}">${chip}</button>`).join("")}</div></section>
        <section class="privacy-banner"><div class="privacy-icon" aria-hidden="true">🪄</div><div><h2>Pas d'IA ni d'envoi réel</h2><p>Les propositions sont des modèles fictifs générés dans ton navigateur. Tu gardes toujours la main sur ce que tu partages.</p></div></section>
        <section class="card card-pad"><p class="eyebrow">À garder en tête</p><p style="margin:0;color:var(--muted);font-size:12px;line-height:1.6">Un bon message te ressemble. Prends ces suggestions comme un point de départ, et non comme une formule magique.</p></section>
      </aside>
    </div>`;
}

function renderMatch() {
  if (!state.selected.has("camille")) {
    return `<div class="page-heading"><p class="eyebrow">La belle surprise</p><h1>Le crush mutuel 💞</h1><p>Le match se révèle quand deux personnes s'ajoutent. Ici, tout est simulé.</p></div><section class="card card-pad" style="max-width:620px;margin:auto;text-align:center;padding:35px 22px"><div style="font-size:42px;margin-bottom:13px" aria-hidden="true">💌</div><h2 style="font-size:20px">Pas encore de match…</h2><p style="color:var(--muted);font-size:13px;line-height:1.6">Pour découvrir la transition, ajoute Camille D. depuis l'écran Crush secret : c'est notre profil fictif de match réciproque.</p><button class="button button-primary" type="button" data-view="crush">Retourner aux crushs</button></section>`;
  }
  return `<div class="page-heading"><p class="eyebrow">Les papillons sont partagés</p><h1>Une jolie surprise t'attend</h1><p>Dans cette démo, Camille a aussi ajouté ton profil fictif. À toi de choisir la suite.</p></div>
    <div class="content-grid two-columns">
      <section class="match-hero">
        <p class="match-kicker">C'est réciproque !</p><h1>Vous avez un crush<br>l'un sur l'autre <span aria-hidden="true">💞</span></h1><p>Un joli début, sans pression et à votre rythme.</p>
        <div class="match-avatars">${avatar({ initials: "L", color: "avatar-lilac" })}<span class="heart-bubble" aria-hidden="true">♥</span>${avatar(people[0])}</div>
        <p class="match-names">Léa &amp; Camille</p><p class="match-caption">Deux profils fictifs, un match tout doux</p>
        <div class="match-actions"><button class="button button-white" type="button" data-action="start-chat">${state.chatStarted ? "Discussion ouverte ✓" : "Commencer à discuter"}</button><button class="button button-glass" type="button" data-view="space">Ouvrir notre espace</button></div>
      </section>
      <aside class="stack">
        <section class="card card-pad"><div class="section-heading"><div><h2>Et maintenant ?</h2><p>Deux façons de prolonger le moment.</p></div></div>
          <div class="match-details"><div class="detail-row"><span aria-hidden="true">💬</span><div><strong>Faire connaissance</strong><small>La discussion ci-dessus est un aperçu local, sans messagerie connectée.</small></div></div><div class="detail-row"><span aria-hidden="true">🌙</span><div><strong>Créer votre cocon</strong><small>Une question par jour, des souvenirs et vos prochaines dates.</small></div></div></div>
        </section>
        ${state.chatStarted ? `<section class="card card-pad" role="status"><p class="eyebrow">Votre conversation fictive</p><p style="margin:0;font-size:13px;line-height:1.6"><strong>Camille :</strong> « Ça me fait plaisir aussi. On commence par un café ? ☕ »</p></section>` : ""}
      </aside>
    </div>`;
}

function formatCountdown(iso) {
  const delta = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(delta)) return "À venir";
  if (delta <= 0) return "C'est aujourd'hui !";
  const days = Math.ceil(delta / 86400000);
  return days === 1 ? "Demain" : `Dans ${days} jours`;
}

function renderSpace() {
  const memories = state.memories.map((memory) => `<article class="memory-item"><div class="memory-art" role="img" aria-label="Illustration fictive de souvenir">${escapeHTML(memory.icon)}</div><div><strong>${escapeHTML(memory.title)}</strong><small>Un souvenir à deux</small><small>${escapeHTML(memory.date)}</small></div></article>`).join("");
  const dates = state.dates.map((date) => `<article class="date-event"><div class="calendar-icon" aria-hidden="true">${escapeHTML(date.icon)}</div><div class="date-event-info"><strong>${escapeHTML(date.title)}</strong><small>${escapeHTML(date.when)}</small></div><span class="date-badge">${formatCountdown(date.date)}</span></article>`).join("");
  return `<div class="page-heading"><p class="eyebrow">Votre petit monde à vous</p><h1>Un espace rien qu'à deux ☼</h1><p>Un lieu tout doux pour vos réponses, vos souvenirs et vos prochains rendez-vous.</p></div>
    <div class="content-grid space-layout">
      <div class="stack">
        <section class="card couple-summary">${avatar({ initials: "L", color: "avatar-lilac" })}<span aria-hidden="true" style="color:#e77b92">♥</span>${avatar(people[0])}<div><strong>Léa &amp; Camille</strong><small>Votre espace de couple fictif</small></div></section>
        <section class="card day-count"><div><strong>24 jours</strong><small>de petits bonheurs partagés</small></div><span class="count-heart" aria-hidden="true">💗</span></section>
        <section class="card card-pad question-card"><div class="section-heading"><div><h2>La question du jour</h2><p>Un petit rituel pour mieux se connaître.</p></div><span class="reveal-icon" aria-hidden="true">💭</span></div>
          <p class="question-text">Si on pouvait s'évader ensemble ce week-end, tu choisirais quelle destination ?</p>
          ${state.answered ? `<p class="answer-blur" style="filter:none;color:#795965;background:#fff3f2"><strong>Ta réponse :</strong> ${escapeHTML(state.answer)}</p><p class="answer-blur" style="filter:none;color:#795965;background:#f8f2ff"><strong>La réponse de Camille :</strong> Un petit chalet au bord d'un lac, avec des livres et du chocolat chaud. 📚</p><p class="small-note">La réponse partenaire est dévoilée après ta réponse. Ces réponses sont fictives.</p>` : `<p class="answer-blur locked" aria-label="La réponse de Camille est masquée">Un petit chalet au bord d'un lac, avec des livres et du chocolat chaud. 📚</p><form class="answer-form" id="answer-form"><label class="field-label" for="daily-answer">Écris d'abord ta réponse</label><textarea id="daily-answer" name="answer" maxlength="140" placeholder="Ta destination idéale…" required></textarea><button class="button button-primary" type="submit">Répondre et découvrir</button></form><p class="small-note">La réponse partenaire est fictive et reste floutée jusqu'à ta réponse.</p>`}
        </section>
      </div>
      <div class="stack">
        <section class="card card-pad memory-card"><div class="section-heading"><div><h2>Vos petits souvenirs</h2><p>Les moments qui méritent de rester.</p></div><span aria-hidden="true">📸</span></div>
          <div class="memory-list">${memories || `<p class="empty-state">Votre premier souvenir sera ici.</p>`}</div><p class="small-note">Illustrations fictives : aucune photo personnelle n'est importée.</p>
          <form class="memory-form" id="memory-form"><label class="field-label" for="memory-title">Ajouter un souvenir</label><input id="memory-title" name="title" maxlength="60" placeholder="Ex. Notre premier pique-nique" required><button class="button button-outline" type="submit">+ Ajouter à la frise</button></form>
        </section>
        <section class="card card-pad date-card"><div class="section-heading"><div><h2>Votre prochain rendez-vous</h2><p>Un projet à attendre avec le sourire.</p></div><span aria-hidden="true">🗓️</span></div>
          <div class="memory-list">${dates || `<p class="empty-state">Aucun rendez-vous prévu.</p>`}</div>
          <form class="date-form" id="date-form"><label class="field-label" for="date-title" style="grid-column:1/-1;margin-bottom:-2px">Planifier un rendez-vous</label><input id="date-title" name="title" maxlength="50" placeholder="Ex. Expo & goûter" required><input name="date" type="datetime-local" aria-label="Date et heure du rendez-vous" required><button class="button button-outline" type="submit" style="grid-column:1/-1">+ Ajouter au calendrier</button></form>
          <p class="small-note">Calendrier de démonstration uniquement, non synchronisé.</p>
        </section>
      </div>
    </div>`;
}

function render() {
  pageLabel.textContent = titles[state.view];
  viewRoot.innerHTML = ({ crush: renderCrush, coach: renderCoach, match: renderMatch, space: renderSpace })[state.view]();
  document.querySelectorAll("[data-view]").forEach((button) => {
    const active = button.dataset.view === state.view;
    button.classList.toggle("active", active);
    if (button.classList.contains("nav-item")) {
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
  });
}

function showToast(message) {
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.append(toast);
  window.setTimeout(() => toast.remove(), 2600);
}

function setView(view) {
  if (!titles[view]) return;
  state.view = view;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function generateMessage() {
  const context = state.context.trim();
  const starters = {
    Tendre: "Coucou Camille, je pensais à toi",
    Drôle: "Question très sérieuse pour Camille",
    Décontracté: "Hey Camille, petite question",
    Attentionné: "Salut Camille, j'espère que ta semaine se passe bien"
  };
  const endings = {
    Tendre: "Ça me ferait plaisir de continuer cette conversation autour d'un café ☕",
    Drôle: "Tu valides un café, ou je dois soudoyer le barista avec une blague ? ☕😄",
    Décontracté: "Ça te dirait qu'on prenne un café un de ces jours ?",
    Attentionné: "Si tu en as envie, on pourrait prendre un café et papoter tranquillement ☕"
  };
  state.generatedMessage = context
    ? `${starters[state.tone]} : ${context.replace(/[.!?]+$/, "")}. ${endings[state.tone]}`
    : `${starters[state.tone]} ! ${endings[state.tone]}`;
  render();
  showToast("Une suggestion a été créée dans cette démo.");
}

document.addEventListener("click", async (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    setView(viewButton.dataset.view);
    return;
  }
  const toneButton = event.target.closest("[data-tone]");
  if (toneButton) {
    state.tone = toneButton.dataset.tone;
    render();
    return;
  }
  const toggleButton = event.target.closest("[data-toggle-person]");
  if (toggleButton) {
    const id = toggleButton.dataset.togglePerson;
    if (state.selected.has(id)) state.selected.delete(id);
    else state.selected.add(id);
    render();
    return;
  }
  const promptButton = event.target.closest("[data-prompt]");
  if (promptButton) {
    const prompts = {
      "Lancer la conversation": "On a parlé de nos cafés préférés…",
      "Faire un compliment": "J'ai envie de lui dire que j'aime son énergie et sa façon de raconter les choses.",
      "Question profonde": "J'aimerais apprendre ce qui lui donne vraiment le sourire."
    };
    state.context = prompts[promptButton.dataset.prompt];
    if (state.view !== "coach") state.view = "coach";
    render();
    document.querySelector("#message-context")?.focus();
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "save-crush") {
    if (state.selected.size === 0) {
      showToast("Choisis d'abord un profil fictif à ajouter.");
      return;
    }
    if (state.selected.has("camille")) {
      setView("match");
      showToast("Dans cette démo, Camille a aussi un crush sur toi 💞");
    } else {
      showToast("C'est noté, ton choix reste secret dans cette démo.");
    }
  } else if (action === "generate-message") {
    state.context = document.querySelector("#message-context").value;
    generateMessage();
  } else if (action === "copy-message") {
    try {
      await navigator.clipboard.writeText(state.generatedMessage);
      showToast("Message copié — à personnaliser avant de l'envoyer !");
    } catch {
      showToast("Copie indisponible ici. Tu peux sélectionner le texte pour le copier.");
    }
  } else if (action === "start-chat") {
    state.chatStarted = true;
    render();
  }
});

document.addEventListener("input", (event) => {
  if (event.target.id === "people-search") {
    const position = event.target.selectionStart;
    state.query = event.target.value;
    render();
    const search = document.querySelector("#people-search");
    search.focus();
    search.setSelectionRange(position, position);
  }
  if (event.target.id === "message-context") state.context = event.target.value;
});

document.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === "add-demo-person") {
    const name = new FormData(form).get("name").trim();
    if (!name) return;
    const existing = people.find((person) => person.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      showToast("Ce profil fictif existe déjà dans la liste.");
      return;
    }
    const initials = name.slice(0, 1).toLocaleUpperCase("fr");
    const id = `demo-${Date.now()}`;
    people.push({ id, name, initials, note: "Profil fictif ajouté pour cette session", color: "avatar-lilac", mutual: false });
    state.selected.add(id);
    state.query = "";
    render();
    showToast("Profil de démonstration ajouté, sans recherche réelle.");
  } else if (form.id === "answer-form") {
    const answer = new FormData(form).get("answer").trim();
    if (!answer) return;
    state.answer = answer;
    state.answered = true;
    render();
    showToast("Ta réponse est enregistrée pour cette session.");
  } else if (form.id === "memory-form") {
    const title = new FormData(form).get("title").trim();
    if (!title) return;
    state.memories.unshift({ title, date: "À l'instant", icon: "💝" });
    render();
    showToast("Souvenir ajouté à ta frise de démonstration.");
  } else if (form.id === "date-form") {
    const data = new FormData(form);
    const title = data.get("title").trim();
    const date = data.get("date");
    if (!title || !date) return;
    state.dates.unshift({
      title,
      when: new Date(date).toLocaleString("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }),
      icon: "💐",
      date: new Date(date).toISOString()
    });
    render();
    showToast("Rendez-vous ajouté au calendrier de démonstration.");
  }
});

render();
