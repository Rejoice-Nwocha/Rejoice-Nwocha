const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.getElementById("primary-navigation");
if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });
  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    });
  });
}


// Local, rules-based Systems Blueprint prototype — no network calls.
const blueprintForm = document.getElementById("blueprint-form");
const blueprintResult = document.getElementById("blueprint-result");
if (blueprintForm && blueprintResult) {
  const blueprints = {
    support: {
      title: "Support assistant",
      components: ["A clear knowledge base with named content owners", "A conversation interface for the selected channel", "A retrieval layer that finds approved answers", "A human handoff queue for unresolved requests"],
      flow: ["Understand the user's question and intent", "Retrieve relevant, approved information", "Respond with a concise answer and source context", "Offer a human handoff when confidence is low"],
      safeguards: ["Do not invent policies, prices or commitments", "Protect personal information and minimise data collection", "Make escalation and correction easy to find"],
      tests: ["Answer accuracy against a reviewed question set", "Successful handoff rate", "User task completion and satisfaction"]
    },
    health: {
      title: "Health information navigator",
      components: ["A clinically reviewed information library with version control", "A simple symptom and intent intake interface", "A rules-based urgency and escalation layer", "A secure human-support pathway and audit log"],
      flow: ["Clarify what information or support the person needs", "Offer only approved educational content", "Check for predefined red flags and urgent escalation rules", "Route uncertain or urgent cases to qualified human support"],
      safeguards: ["Never diagnose or replace a clinician", "Use clinically approved language and reviewed escalation rules", "Minimise sensitive data and make privacy terms understandable"],
      tests: ["Clinical review of every content pathway", "Red-flag escalation testing", "Comprehension, accessibility and language testing"]
    },
    analytics: {
      title: "Data analysis assistant",
      components: ["A governed source dataset and data dictionary", "A validation and transformation layer", "A query or analysis interface with controlled permissions", "A reporting layer with traceable calculations"],
      flow: ["Confirm the business question and metric definitions", "Validate data quality and missing values", "Run approved calculations and comparisons", "Present findings with assumptions and limitations"],
      safeguards: ["Respect row-level permissions and sensitive fields", "Show metric definitions and calculation logic", "Flag small samples, missing data and uncertain conclusions"],
      tests: ["Reconcile outputs against trusted calculations", "Test edge cases and incomplete data", "Review usefulness and reproducibility of reports"]
    },
    operations: {
      title: "Operations workflow assistant",
      components: ["A structured intake form or event trigger", "A workflow engine with explicit states", "Role-based approvals and notifications", "An activity log and exception queue"],
      flow: ["Capture a request with required fields", "Validate it against workflow rules", "Route it to the right owner or approval step", "Record the outcome and surface exceptions"],
      safeguards: ["Require approval for consequential actions", "Keep an auditable record of changes", "Provide a manual fallback when automation fails"],
      tests: ["Successful completion across normal workflow paths", "Permission and approval boundary tests", "Failure recovery and duplicate-event tests"]
    }
  };
  const channelNames = {web:"web application",whatsapp:"WhatsApp",mobile:"mobile application",internal:"internal dashboard"};
  const connectivityNames = {online:"reliable internet",limited:"intermittent / low-bandwidth access",offline:"offline-first operation"};
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const list = items => "<ul>" + items.map(item => "<li>" + escapeHtml(item) + "</li>").join("") + "</ul>";
  blueprintForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(blueprintForm);
    const domain = blueprints[data.get("domain")];
    const goal = String(data.get("goal") || "").trim();
    const channel = channelNames[data.get("channel")];
    const connectivity = connectivityNames[data.get("connectivity")];
    if (!goal) return;
    const connectivityNote = data.get("connectivity") === "offline"
      ? "Design local storage and on-device rules first; synchronise safely when a connection returns. Avoid making core tasks depend on a live model call."
      : data.get("connectivity") === "limited"
      ? "Keep payloads small, cache approved content, support retries and make the core journey resilient to dropped connections."
      : "Use secure hosted services, monitor availability and provide a graceful fallback when dependencies are unavailable.";
    blueprintResult.innerHTML = `
      <div class="result-grid">
        <article class="result-card result-summary"><h4>System brief</h4><p><strong>${escapeHtml(domain.title)}</strong> for ${escapeHtml(channel)}. Goal: ${escapeHtml(goal)}. Connectivity assumption: ${escapeHtml(connectivity)}.</p></article>
        <article class="result-card"><h4>01 · Core components</h4>${list(domain.components)}</article>
        <article class="result-card"><h4>02 · User flow</h4>${list(domain.flow)}</article>
        <article class="result-card"><h4>03 · Safeguards</h4>${list(domain.safeguards)}</article>
        <article class="result-card"><h4>04 · Evaluation</h4>${list(domain.tests)}</article>
        <article class="result-card result-summary"><h4>Architecture consideration</h4><p>${escapeHtml(connectivityNote)}</p></article>
      </div>`;
  });
}

// LANI's Japanese welcome — plays only after the visitor chooses to hear it.
const laniWelcome = document.getElementById("lani-welcome");
if (laniWelcome) {
  const welcomePlay = document.getElementById("lani-welcome-play");
  const welcomeMute = document.getElementById("lani-welcome-mute");
  const welcomeStatus = document.getElementById("lani-welcome-status");
  let welcomeMuted = false;
  let welcomeUtterance = null;

  const japaneseVoiceNames = /(?:kyoko|nanami|haruka|ayumi|mizuki|sakura|yui|mai|akari|ichika|female|woman)/i;
  const masculineVoiceNames = /(?:otoya|keita|ichiro|takumi|male|man)/i;
  const greetingLine = "こんにちは。ラニの世界へようこそ。どうぞ、ごゆっくり。";

  function chooseJapaneseVoice(voices) {
    const japaneseVoices = voices.filter(voice => /^ja(?:-|_)/i.test(voice.lang));
    return japaneseVoices.find(voice => japaneseVoiceNames.test(voice.name))
      || japaneseVoices.find(voice => !masculineVoiceNames.test(voice.name))
      || japaneseVoices[0]
      || null;
  }

  function stopWelcome() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    laniWelcome.classList.remove("is-speaking");
    welcomeUtterance = null;
    welcomePlay.textContent = "Hear LANI";
  }

  welcomeMute.addEventListener("click", () => {
    welcomeMuted = !welcomeMuted;
    welcomeMute.setAttribute("aria-pressed", String(welcomeMuted));
    welcomeMute.textContent = welcomeMuted ? "Unmute" : "Mute";
    welcomeMute.setAttribute("aria-label", welcomeMuted ? "Turn on LANI's welcome voice" : "Mute LANI's welcome voice");
    if (welcomeMuted) {
      stopWelcome();
      welcomeStatus.textContent = "Sound is off";
    } else {
      welcomeStatus.textContent = "Sound is on. Tap to hear LANI.";
    }
  });

  welcomePlay.addEventListener("click", () => {
    if (welcomeMuted) {
      welcomeStatus.textContent = "Sound is off. Choose Unmute to hear LANI.";
      return;
    }
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      welcomeStatus.textContent = "Speech playback is not supported in this browser.";
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    const japaneseVoices = voices.filter(voice => /^ja(?:-|_)/i.test(voice.lang));
    const selectedVoice = chooseJapaneseVoice(voices);
    if (voices.length && !japaneseVoices.length) {
      welcomeStatus.textContent = "No Japanese voice is available on this device yet.";
      return;
    }

    stopWelcome();
    const utterance = new SpeechSynthesisUtterance(greetingLine);
    utterance.lang = selectedVoice ? selectedVoice.lang : "ja-JP";
    utterance.rate = 0.88;
    utterance.pitch = 0.93;
    utterance.volume = 1;
    if (selectedVoice) utterance.voice = selectedVoice;

    welcomeUtterance = utterance;
    utterance.onstart = () => {
      laniWelcome.classList.add("is-speaking");
      welcomePlay.textContent = "Speaking…";
      welcomeStatus.textContent = "LANI is saying hello in Japanese";
    };
    utterance.onend = () => {
      laniWelcome.classList.remove("is-speaking");
      welcomePlay.textContent = "Replay greeting";
      welcomeStatus.textContent = "Welcome in. Take your time.";
      welcomeUtterance = null;
    };
    utterance.onerror = () => {
      laniWelcome.classList.remove("is-speaking");
      welcomePlay.textContent = "Try again";
      welcomeStatus.textContent = "Voice playback did not start. Check your device's Japanese voice settings.";
      welcomeUtterance = null;
    };

    window.speechSynthesis.speak(utterance);
  });

  window.addEventListener("pagehide", stopWelcome);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && welcomeUtterance) stopWelcome();
  });
}
