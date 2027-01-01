/* Copyright (c) 2027 KayalDev. All rights reserved. */
(() => {
  const START_BALANCE = 420;
  const scenarios = window.MOMO_SCENARIOS;

  const state = {
    index: 0,
    score: 0,
    balance: START_BALANCE,
    view: "home",
    checkedWallet: false,
    answered: false,
    history: [],
  };

  const els = {
    landing: document.getElementById("landing"),
    game: document.getElementById("game"),
    feedback: document.getElementById("feedback"),
    results: document.getElementById("results"),
    startBtn: document.getElementById("start-btn"),
    nextBtn: document.getElementById("next-btn"),
    replayBtn: document.getElementById("replay-btn"),
    homeBtn: document.getElementById("home-btn"),
    scenarioCount: document.getElementById("scenario-count"),
    scenarioTitle: document.getElementById("scenario-title"),
    scorePill: document.getElementById("score-pill"),
    homeBalance: document.getElementById("home-balance"),
    walletBalance: document.getElementById("wallet-balance"),
    smsBadge: document.getElementById("sms-badge"),
    callBadge: document.getElementById("call-badge"),
    smsCard: document.getElementById("sms-card"),
    txList: document.getElementById("tx-list"),
    callScreen: document.getElementById("call-screen"),
    homeAlert: document.getElementById("home-alert"),
    decisionPrompt: document.getElementById("decision-prompt"),
    choiceList: document.getElementById("choice-list"),
    feedbackKicker: document.getElementById("feedback-kicker"),
    feedbackTitle: document.getElementById("feedback-title"),
    feedbackBody: document.getElementById("feedback-body"),
    feedbackHabit: document.getElementById("feedback-habit"),
    resultsRank: document.getElementById("results-rank"),
    resultsScore: document.getElementById("results-score"),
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

  function setView(view) {
    state.view = view;
    document.querySelectorAll(".phone-view").forEach((node) => node.classList.add("hidden"));
    document.getElementById(`phone-${view}`).classList.remove("hidden");
    if (view === "wallet") {
      state.checkedWallet = true;
    }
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
    if (scenario.sms) {
      blocks.push(smsMarkup(scenario.sms));
    }
    if (scenario.extraSms) {
      blocks.push(smsMarkup(scenario.extraSms));
    }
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

  function loadScenario() {
    const scenario = current();
    state.balance = scenario.startBalance + (scenario.credit || 0);
    state.view = "home";
    state.checkedWallet = false;
    state.answered = false;

    els.scenarioCount.textContent = `Scenario ${state.index + 1} of ${scenarios.length}`;
    els.scenarioTitle.textContent = scenario.title;
    els.scorePill.textContent = `Score ${state.score}`;
    els.smsBadge.classList.toggle("hidden", !scenario.sms && !scenario.extraSms);
    els.callBadge.classList.toggle("hidden", !scenario.call);

    if (scenario.homeAlert) {
      els.homeAlert.textContent = scenario.homeAlert;
      els.homeAlert.classList.remove("hidden");
    } else {
      els.homeAlert.classList.add("hidden");
    }

    renderWallet();
    renderSms();
    renderCall();
    renderChoices();
    setView(scenario.call ? "call" : scenario.sms ? "messages" : "home");
    show(els.game);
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
      return;
    }

    state.answered = true;
    state.balance = choice.resultBalance;
    const points = choice.safe ? 10 : 0;
    state.score += points;
    state.history.push({
      title: scenario.title,
      safe: choice.safe,
      habit: choice.habit,
    });

    els.feedbackKicker.textContent = choice.safe ? "Safe move" : "That choice costs money";
    els.feedbackTitle.textContent = choice.safe ? "You kept control." : "The wallet took a hit.";
    els.feedbackBody.textContent = `${choice.feedback} Balance now: ${money(state.balance)}.`;
    els.feedbackHabit.textContent = choice.habit;
    els.nextBtn.textContent =
      state.index === scenarios.length - 1 ? "See results" : "Next scenario";
    show(els.feedback);
  }

  function showResults() {
    const max = scenarios.length * 10;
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
  }

  function startGame() {
    state.index = 0;
    state.score = 0;
    state.history = [];
    loadScenario();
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
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
