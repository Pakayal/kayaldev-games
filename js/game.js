/* Copyright (c) 2027 KayalDev. All rights reserved. */
(() => {
  const START_BALANCE = 420;
  const scenarios = window.MOMO_SCENARIOS;
  const FLAVOR = {
    "fake-school-fees": "Morning · Trotro stop",
    "real-mistake": "Late morning · Campus gate",
    "agent-redirect": "Midday · Same caller, new number",
    "fake-care": "Afternoon · Unknown office line",
    "promo-prize": "Evening · Promo SMS",
    "agent-phone": "Market hour · MoMo kiosk",
    "payment-prompt": "Night · Surprise PIN prompt",
    "blocked-wallet": "Late night · Urgent SMS",
  };

  const state = {
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    balance: START_BALANCE,
    view: "home",
    checkedWallet: false,
    answered: false,
    history: [],
    soundOn: true,
    audio: null,
  };

  const els = {
    landing: document.getElementById("landing"),
    game: document.getElementById("game"),
    feedback: document.getElementById("feedback"),
    results: document.getElementById("results"),
    startBtn: document.getElementById("start-btn"),
    soundBtn: document.getElementById("sound-btn"),
    nextBtn: document.getElementById("next-btn"),
    replayBtn: document.getElementById("replay-btn"),
    homeBtn: document.getElementById("home-btn"),
    scenarioCount: document.getElementById("scenario-count"),
    scenarioTitle: document.getElementById("scenario-title"),
    sceneMeta: document.getElementById("scene-meta"),
    scorePill: document.getElementById("score-pill"),
    streakPill: document.getElementById("streak-pill"),
    progress: document.getElementById("progress"),
    phone: document.getElementById("phone"),
    phoneState: document.getElementById("phone-state"),
    toast: document.getElementById("toast"),
    homeBalance: document.getElementById("home-balance"),
    walletBalance: document.getElementById("wallet-balance"),
    smsBadge: document.getElementById("sms-badge"),
    callBadge: document.getElementById("call-badge"),
    smsCard: document.getElementById("sms-card"),
    txList: document.getElementById("tx-list"),
    callScreen: document.getElementById("call-screen"),
    homeAlert: document.getElementById("home-alert"),
    pressure: document.getElementById("pressure"),
    decisionPrompt: document.getElementById("decision-prompt"),
    choiceList: document.getElementById("choice-list"),
    feedbackKicker: document.getElementById("feedback-kicker"),
    feedbackTitle: document.getElementById("feedback-title"),
    pointsBurst: document.getElementById("points-burst"),
    feedbackBody: document.getElementById("feedback-body"),
    feedbackHabit: document.getElementById("feedback-habit"),
    resultsRank: document.getElementById("results-rank"),
    resultsScore: document.getElementById("results-score"),
    resultsStreak: document.getElementById("results-streak"),
    resultsStopped: document.getElementById("results-stopped"),
    resultsBody: document.getElementById("results-body"),
    resultsHabits: document.getElementById("results-habits"),
    clock: document.getElementById("clock"),
  };

  function money(value) {
    return `GH¢${value.toFixed(2)}`;
  }

  function show(screen) {
    [els.landing, els.game, els.feedback, els.results].forEach((node) => {
      node.classList.add("hidden");
    });
    screen.classList.remove("hidden");
  }

  function current() {
    return scenarios[state.index];
  }

  function ensureAudio() {
    if (!state.audio) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) state.audio = new AudioCtx();
    }
    if (state.audio && state.audio.state === "suspended") {
      state.audio.resume();
    }
  }

  function tone(freq, duration, type, gainValue) {
    if (!state.soundOn) return;
    ensureAudio();
    if (!state.audio) return;
    const osc = state.audio.createOscillator();
    const gain = state.audio.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    gain.gain.value = gainValue || 0.05;
    osc.connect(gain);
    gain.connect(state.audio.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, state.audio.currentTime + duration);
    osc.stop(state.audio.currentTime + duration);
  }

  function playAlert() {
    tone(880, 0.12, "square", 0.04);
    setTimeout(() => tone(660, 0.16, "square", 0.04), 140);
  }

  function playSafe() {
    tone(523, 0.12, "triangle", 0.05);
    setTimeout(() => tone(784, 0.18, "triangle", 0.05), 120);
  }

  function playHit() {
    tone(180, 0.28, "sawtooth", 0.05);
  }

  function setView(view) {
    state.view = view;
    document.querySelectorAll(".phone-view").forEach((node) => node.classList.add("hidden"));
    document.getElementById(`phone-${view}`).classList.remove("hidden");
    if (view === "wallet") {
      state.checkedWallet = true;
      els.pressure.textContent = "Good. You checked the real wallet. Now decide.";
    }
  }

  function renderProgress() {
    els.progress.innerHTML = scenarios
      .map((_, index) => {
        const status =
          index < state.index ? "done" : index === state.index ? "current" : "todo";
        return `<span class="dot ${status}"></span>`;
      })
      .join("");
  }

  function renderWallet() {
    const scenario = current();
    els.homeBalance.textContent = money(state.balance);
    els.walletBalance.textContent = money(state.balance);
    const rows = [
      `<li><span>Opening balance</span><strong>${money(scenario.startBalance)}</strong></li>`,
    ];
    if (scenario.credit) {
      rows.push(
        `<li><span>Received from ${scenario.call ? scenario.call.number : "sender"}</span><strong>+${money(scenario.credit)}</strong></li>`
      );
    } else {
      rows.push(`<li><span>No new credit in this scenario</span><strong>${money(0)}</strong></li>`);
    }
    els.txList.innerHTML = rows.join("");
  }

  function renderSms() {
    const scenario = current();
    if (!scenario.sms && !scenario.extraSms) {
      els.smsCard.innerHTML = "<p>No new message in this scenario.</p>";
      return;
    }
    const blocks = [];
    if (scenario.sms) blocks.push(smsMarkup(scenario.sms));
    if (scenario.extraSms) blocks.push(smsMarkup(scenario.extraSms));
    els.smsCard.innerHTML = blocks.join("");
  }

  function smsMarkup(sms) {
    return `
      <p class="sms-from">${sms.from}</p>
      <p class="sms-tag">${sms.official ? "Looks like a network alert" : "Came from a normal number or unknown sender"}</p>
      <p class="sms-text">${sms.text}</p>
    `;
  }

  function renderCall() {
    const scenario = current();
    if (!scenario.call) {
      els.callScreen.innerHTML = `
        <p class="call-kicker">Phone</p>
        <h3>No incoming call</h3>
        <p>Stay on the other screens and decide from what you can see.</p>
        <button class="btn ghost" type="button" data-open="home">Back to home</button>
      `;
      return;
    }
    els.callScreen.innerHTML = `
      <div class="ring" aria-hidden="true"></div>
      <p class="call-kicker">Incoming call</p>
      <h3>${scenario.call.name}</h3>
      <p class="call-number">${scenario.call.number}</p>
      <blockquote>${scenario.call.script}</blockquote>
      <div class="call-actions">
        <button class="btn ghost" type="button" data-open="messages">Read SMS</button>
        <button class="btn ghost" type="button" data-open="wallet">Check wallet</button>
        <button class="btn ghost" type="button" data-open="home">Leave call</button>
      </div>
    `;
  }

  function renderChoices() {
    const scenario = current();
    els.decisionPrompt.textContent = scenario.prompt;
    els.choiceList.innerHTML = scenario.choices
      .map(
        (choice) =>
          `<button class="choice" type="button" data-choice="${choice.id}">${choice.label}</button>`
      )
      .join("");
  }

  function showToast(text) {
    els.toast.textContent = text;
    els.toast.classList.remove("hidden");
    els.toast.classList.remove("show");
    void els.toast.offsetWidth;
    els.toast.classList.add("show");
  }

  function loadScenario() {
    const scenario = current();
    state.balance = scenario.startBalance + (scenario.credit || 0);
    state.view = "home";
    state.checkedWallet = false;
    state.answered = false;

    els.scenarioCount.textContent = `Threat ${state.index + 1} of ${scenarios.length}`;
    els.scenarioTitle.textContent = scenario.title;
    els.sceneMeta.textContent = FLAVOR[scenario.id] || "Today · Ghana";
    els.scorePill.textContent = `Score ${state.score}`;
    els.streakPill.textContent = `Streak ${state.streak}`;
    els.smsBadge.classList.toggle("hidden", !scenario.sms && !scenario.extraSms);
    els.callBadge.classList.toggle("hidden", !scenario.call);
    els.pressure.textContent = scenario.call
      ? "The caller is waiting. Check first, then decide."
      : "Something just arrived. Check first, then decide.";
    els.phoneState.textContent = scenario.call ? "Ringing…" : "New alert";

    if (scenario.homeAlert) {
      els.homeAlert.textContent = scenario.homeAlert;
      els.homeAlert.classList.remove("hidden");
    } else {
      els.homeAlert.classList.add("hidden");
    }

    renderProgress();
    renderWallet();
    renderSms();
    renderCall();
    renderChoices();
    setView(scenario.call ? "call" : scenario.sms ? "messages" : "home");
    show(els.game);

    els.phone.classList.remove("buzz");
    void els.phone.offsetWidth;
    els.phone.classList.add("buzz");
    showToast(scenario.call ? `Incoming call · ${scenario.call.name}` : "New message arrived");
    playAlert();
  }

  function choose(choiceId) {
    if (state.answered) return;
    const scenario = current();
    const choice = scenario.choices.find((item) => item.id === choiceId);
    if (!choice) return;

    if (choice.requiresWallet && !state.checkedWallet) {
      els.decisionPrompt.textContent =
        "Open Wallet and check the real balance first. Then choose again.";
      setView("wallet");
      tone(420, 0.1, "square", 0.03);
      return;
    }

    state.answered = true;
    state.balance = choice.resultBalance;
    if (choice.safe) {
      state.score += 10;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      playSafe();
    } else {
      state.streak = 0;
      playHit();
    }
    state.history.push({
      title: scenario.title,
      safe: choice.safe,
      habit: choice.habit,
    });

    els.feedback.classList.toggle("hit", !choice.safe);
    els.feedback.classList.toggle("safe", choice.safe);
    els.feedbackKicker.textContent = choice.safe ? "Threat stopped" : "Wallet hit";
    els.feedbackTitle.textContent = choice.safe ? "You kept control." : "The wallet took a hit.";
    els.pointsBurst.textContent = choice.safe ? `+10 · streak ${state.streak}` : "Streak broken";
    els.feedbackBody.textContent = `${choice.feedback} Balance now: ${money(state.balance)}.`;
    els.feedbackHabit.textContent = choice.habit;
    els.nextBtn.textContent =
      state.index === scenarios.length - 1 ? "See results" : "Next threat";
    show(els.feedback);
  }

  function showResults() {
    const max = scenarios.length * 10;
    const stopped = state.history.filter((item) => item.safe).length;
    const ratio = state.score / max;
    let rank = "Keep practising";
    let body = "The scams are designed to rush you. Slow down, check the wallet, and keep your PIN private.";
    if (ratio >= 0.85) {
      rank = "Wallet Guard";
      body = "You paused, checked, and refused the usual tricks. That is the habit that protects real money.";
    } else if (ratio >= 0.6) {
      rank = "Careful user";
      body = "You caught several scams. Replay the ones that rushed you, especially fake alerts and PIN requests.";
    }

    els.resultsRank.textContent = rank;
    els.resultsScore.textContent = `${state.score} / ${max}`;
    els.resultsStreak.textContent = String(state.bestStreak);
    els.resultsStopped.textContent = `${stopped} / ${scenarios.length}`;
    els.resultsBody.textContent = body;
    els.resultsHabits.innerHTML = [
      "Check the real wallet balance before you send money back.",
      "Never share a PIN, password, or verification code.",
      "If money arrived by mistake, let the network reverse it.",
      "Report fraud quickly to your network and the Cyber Security Authority on 292.",
    ]
      .map((item) => `<li>${item}</li>`)
      .join("");
    show(els.results);
    if (ratio >= 0.85) playSafe();
  }

  function startGame() {
    ensureAudio();
    state.index = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.history = [];
    loadScenario();
  }

  function toggleSound() {
    state.soundOn = !state.soundOn;
    els.soundBtn.textContent = state.soundOn ? "Sound on" : "Sound off";
    els.soundBtn.setAttribute("aria-pressed", String(state.soundOn));
    if (state.soundOn) {
      ensureAudio();
      tone(660, 0.1, "triangle", 0.04);
    }
  }

  function tickClock() {
    const now = new Date();
    els.clock.textContent = now.toLocaleTimeString("en-GH", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  document.body.addEventListener("click", (event) => {
    const open = event.target.closest("[data-open]");
    if (open) {
      setView(open.getAttribute("data-open"));
      return;
    }
    const choice = event.target.closest("[data-choice]");
    if (choice) {
      choose(choice.getAttribute("data-choice"));
    }
  });

  els.startBtn.addEventListener("click", startGame);
  els.soundBtn.addEventListener("click", toggleSound);
  els.replayBtn.addEventListener("click", startGame);
  els.homeBtn.addEventListener("click", () => show(els.landing));
  els.nextBtn.addEventListener("click", () => {
    if (state.index >= scenarios.length - 1) {
      showResults();
      return;
    }
    state.index += 1;
    loadScenario();
  });

  tickClock();
  setInterval(tickClock, 30000);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
    });
  }
})();
