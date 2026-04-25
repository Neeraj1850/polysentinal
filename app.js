const fallbackMarkets = [
  {
    id: "fed-cuts-june",
    question: "Will the Fed cut rates by July?",
    slug: "fed-cut-by-july-2026",
    category: "macro",
    probability: 41,
    baselineProbability: 41,
    volume: 1240000,
    endDate: "2026-07-31T00:00:00Z",
    tokenIds: [],
  },
  {
    id: "eth-etf-approval",
    question: "Will a major ETH treasury product launch before Q4?",
    slug: "eth-treasury-product-launch-before-q4-2026",
    category: "crypto",
    probability: 34,
    baselineProbability: 34,
    volume: 980000,
    endDate: "2026-09-30T00:00:00Z",
    tokenIds: [],
  },
  {
    id: "usdc-depeg",
    question: "Will a top stablecoin trade below $0.99 this month?",
    slug: "top-stablecoin-below-099-this-month",
    category: "risk",
    probability: 22,
    baselineProbability: 22,
    volume: 760000,
    endDate: "2026-04-30T00:00:00Z",
    tokenIds: [],
  },
  {
    id: "sol-outperform",
    question: "Will SOL outperform ETH over the next 30 days?",
    slug: "sol-outperform-eth-next-30-days",
    category: "rotation",
    probability: 57,
    baselineProbability: 57,
    volume: 640000,
    endDate: "2026-05-24T00:00:00Z",
    tokenIds: [],
  },
  {
    id: "bridge-incident",
    question: "Will a top-10 bridge suffer a major incident before June?",
    slug: "top-10-bridge-major-incident-before-june",
    category: "security",
    probability: 29,
    baselineProbability: 29,
    volume: 520000,
    endDate: "2026-05-31T00:00:00Z",
    tokenIds: [],
  },
];

const agents = [
  {
    key: "research",
    role: "Signal Analyst",
    name: "Research Agent",
    body: "Monitoring Polymarket for market regime shifts and probability spikes.",
    evidence: "Standby for market movement.",
    status: "Standby",
    tone: "idle",
  },
  {
    key: "risk",
    role: "Risk Committee",
    name: "Risk Agent",
    body: "Applying treasury policy constraints and veto logic before any capital moves.",
    evidence: "Waiting for a research packet.",
    status: "Standby",
    tone: "idle",
  },
  {
    key: "execution",
    role: "Onchain Operator",
    name: "Execution Agent",
    body: "Simulating the next action and preparing the settlement path.",
    evidence: "No transaction queued.",
    status: "Standby",
    tone: "idle",
  },
];

const state = {
  markets: [],
  selectedMarketId: null,
  feedMode: "Snapshot mode",
  policy: {
    direction: "below",
    threshold: 35,
    action: "rotate-stables",
    amount: 30,
    approval: "quorum",
  },
  timeline: [],
  socket: null,
  socketHeartbeat: null,
};

const els = {
  watchlist: document.querySelector("#watchlist"),
  marketSelect: document.querySelector("#market-select"),
  directionSelect: document.querySelector("#direction-select"),
  thresholdRange: document.querySelector("#threshold-range"),
  thresholdLabel: document.querySelector("#threshold-label"),
  actionSelect: document.querySelector("#action-select"),
  amountRange: document.querySelector("#amount-range"),
  amountLabel: document.querySelector("#amount-label"),
  approvalSelect: document.querySelector("#approval-select"),
  policySummaryText: document.querySelector("#policy-summary-text"),
  policyPrompt: document.querySelector("#policy-prompt"),
  parseButton: document.querySelector("#parse-button"),
  resetButton: document.querySelector("#reset-button"),
  armButton: document.querySelector("#arm-button"),
  shockButton: document.querySelector("#shock-button"),
  templateButton: document.querySelector("#template-button"),
  runDemoButton: document.querySelector("#run-demo-button"),
  agentsGrid: document.querySelector("#agents-grid"),
  agentConsensus: document.querySelector("#agent-consensus"),
  executionStatus: document.querySelector("#execution-status"),
  executionRoute: document.querySelector("#execution-route"),
  executionExplainer: document.querySelector("#execution-explainer"),
  execRisk: document.querySelector("#exec-risk"),
  execSlippage: document.querySelector("#exec-slippage"),
  execGas: document.querySelector("#exec-gas"),
  execSettlement: document.querySelector("#exec-settlement"),
  timeline: document.querySelector("#timeline"),
  clearLogButton: document.querySelector("#clear-log-button"),
  dataStatus: document.querySelector("#data-status"),
  feedModePill: document.querySelector("#feed-mode"),
  metricMarkets: document.querySelector("#metric-markets"),
  metricApproval: document.querySelector("#metric-approval"),
};

function formatCompactNumber(value) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatRelativeDeadline(dateString) {
  if (!dateString) {
    return "No expiry";
  }

  const then = new Date(dateString).getTime();
  const now = Date.now();
  const diff = Math.max(0, then - now);
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return "Ends today";
  }

  if (days === 1) {
    return "Ends in 1 day";
  }

  return `Ends in ${days} days`;
}

function parseJsonArray(input) {
  if (Array.isArray(input)) {
    return input;
  }

  if (typeof input !== "string" || input.trim().length === 0) {
    return [];
  }

  try {
    const parsed = JSON.parse(input);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function extractProbability(market) {
  const outcomePrices = parseJsonArray(market.outcomePrices);
  const maybeYes = Number.parseFloat(outcomePrices[0] ?? "0");

  if (Number.isFinite(maybeYes) && maybeYes >= 0 && maybeYes <= 1) {
    return Math.round(maybeYes * 100);
  }

  const yesPrice = Number.parseFloat(market.lastTradePrice ?? market.bestAsk ?? "0");

  if (Number.isFinite(yesPrice) && yesPrice >= 0 && yesPrice <= 1) {
    return Math.round(yesPrice * 100);
  }

  return 50;
}

function normalizeMarkets(rawMarkets) {
  return rawMarkets
    .filter((market) => market.question)
    .map((market) => {
      const probability = extractProbability(market);
      const tokenIds = parseJsonArray(market.clobTokenIds);

      return {
        id: String(market.id ?? market.slug ?? market.question),
        question: market.question,
        slug: market.slug,
        category: (market.category || "general").toLowerCase(),
        probability,
        baselineProbability: probability,
        volume: Number.parseFloat(market.volume ?? "0"),
        endDate: market.endDate,
        description: market.description || "",
        tokenIds,
      };
    })
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 6);
}

async function fetchMarkets() {
  try {
    const response = await fetch(
      "https://gamma-api.polymarket.com/markets?active=true&closed=false&limit=12",
      {
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Feed responded with ${response.status}`);
    }

    const rawMarkets = await response.json();
    const normalized = normalizeMarkets(rawMarkets);

    if (normalized.length === 0) {
      throw new Error("No live markets returned");
    }

    state.markets = normalized;
    state.feedMode = "Live Gamma snapshot";
    els.dataStatus.textContent = "Live market feed connected";
    els.feedModePill.textContent = state.feedMode;
  } catch (error) {
    console.warn("Unable to fetch live Polymarket markets.", error);
    state.markets = fallbackMarkets.map((market) => ({ ...market }));
    state.feedMode = "Demo fallback";
    els.dataStatus.textContent = "Demo market feed loaded";
    els.feedModePill.textContent = state.feedMode;
    pushTimeline(
      "Fallback mode",
      "Live Polymarket data was unavailable, so PolySentinel loaded a local market pack for the guided demo."
    );
  }

  if (!state.selectedMarketId && state.markets[0]) {
    state.selectedMarketId = state.markets[0].id;
  }

  renderMarketSelect();
  renderWatchlist();
  updateSummary();
  renderExecution();
  subscribeToSelectedMarket();
}

function getSelectedMarket() {
  return state.markets.find((market) => market.id === state.selectedMarketId) ?? state.markets[0];
}

function renderWatchlist() {
  els.metricMarkets.textContent = String(state.markets.length);
  els.watchlist.innerHTML = "";
  const template = document.querySelector("#watch-card-template");

  state.markets.forEach((market) => {
    const fragment = template.content.cloneNode(true);
    const root = fragment.querySelector(".watch-card");
    const category = fragment.querySelector(".watch-card-category");
    const probability = fragment.querySelector(".watch-card-probability");
    const question = fragment.querySelector(".watch-card-question");
    const meta = fragment.querySelector(".watch-card-meta");
    const fill = fragment.querySelector(".watch-card-fill");

    if (market.id === state.selectedMarketId) {
      root.classList.add("is-active");
    }

    category.textContent = market.category;
    probability.textContent = `${market.probability}% yes`;
    question.textContent = market.question;
    meta.textContent = `${formatCompactNumber(market.volume)} volume • ${formatRelativeDeadline(
      market.endDate
    )}`;
    fill.style.width = `${market.probability}%`;
    root.addEventListener("click", () => {
      state.selectedMarketId = market.id;
      renderWatchlist();
      renderMarketSelect();
      updateSummary();
      renderExecution();
      subscribeToSelectedMarket();
    });

    els.watchlist.appendChild(fragment);
  });
}

function renderMarketSelect() {
  els.marketSelect.innerHTML = "";

  state.markets.forEach((market) => {
    const option = document.createElement("option");
    option.value = market.id;
    option.textContent = market.question;
    els.marketSelect.appendChild(option);
  });

  els.marketSelect.value = state.selectedMarketId ?? state.markets[0]?.id ?? "";
}

function humanizeAction(action) {
  switch (action) {
    case "rotate-stables":
      return "rotate to stables";
    case "hedge-eth":
      return "hedge ETH exposure";
    case "pause-strategy":
      return "pause the active strategy";
    case "increase-eth":
      return "add ETH on strength";
    default:
      return "rebalance";
  }
}

function humanizeApproval(approval) {
  switch (approval) {
    case "human":
      return "human approval";
    case "auto":
      return "automatic execution";
    default:
      return "a risk quorum";
  }
}

function humanizeApprovalClause(approval) {
  switch (approval) {
    case "human":
      return "human approval is received";
    case "auto":
      return "automatic execution is enabled";
    default:
      return "a risk quorum approves the action";
  }
}

function updateSummary() {
  const market = getSelectedMarket();
  const directionText =
    state.policy.direction === "below" ? "falls below" : "rises above";
  const actionText = humanizeAction(state.policy.action);
  const approvalText = humanizeApproval(state.policy.approval);
  const approvalClause = humanizeApprovalClause(state.policy.approval);

  if (!market) {
    return;
  }

  els.policySummaryText.textContent = `When "${market.question}" ${directionText} ${state.policy.threshold}%, ${actionText} with ${state.policy.amount}% of portfolio capital after ${approvalClause}.`;
  els.metricApproval.textContent = approvalText.replace(/^a /, "");
}

function renderAgents() {
  els.agentsGrid.innerHTML = "";
  const template = document.querySelector("#agent-card-template");

  agents.forEach((agent) => {
    const fragment = template.content.cloneNode(true);
    const root = fragment.querySelector(".agent-card");
    const role = fragment.querySelector(".agent-role");
    const name = fragment.querySelector(".agent-name");
    const status = fragment.querySelector(".agent-status");
    const body = fragment.querySelector(".agent-body");
    const evidence = fragment.querySelector(".agent-evidence");

    if (agent.tone === "active") {
      root.classList.add("is-active");
    }

    if (agent.tone === "positive") {
      root.classList.add("is-positive");
    }

    if (agent.tone === "alert") {
      root.classList.add("is-alert");
    }

    role.textContent = agent.role;
    name.textContent = agent.name;
    status.textContent = agent.status;
    body.textContent = agent.body;
    evidence.textContent = agent.evidence;
    els.agentsGrid.appendChild(fragment);
  });
}

function renderExecution(triggered = false) {
  const market = getSelectedMarket();
  const actionText = humanizeAction(state.policy.action);
  const settledAmount = `${state.policy.amount}%`;
  const isDefensive = state.policy.direction === "below";

  if (!market) {
    return;
  }

  els.execRisk.textContent = settledAmount;
  els.execSlippage.textContent = triggered ? "0.24%" : "0.18%";
  els.execGas.textContent = triggered ? "0.0031 ETH" : "0.0024 ETH";
  els.execSettlement.textContent =
    state.policy.approval === "auto" && triggered ? "Queued" : "Simulated";
  els.executionStatus.textContent = triggered ? "Trigger crossed" : "Awaiting trigger";

  if (state.policy.action === "rotate-stables") {
    els.executionRoute.textContent =
      "Treasury token -> Uniswap -> USDC reserve vault";
  } else if (state.policy.action === "hedge-eth") {
    els.executionRoute.textContent =
      "ETH exposure -> hedge leg -> protected treasury bucket";
  } else if (state.policy.action === "pause-strategy") {
    els.executionRoute.textContent =
      "Vault strategy -> pause transaction -> safe idle reserve";
  } else {
    els.executionRoute.textContent = "USDC reserve -> Uniswap -> ETH opportunity bucket";
  }

  els.executionExplainer.textContent = triggered
    ? `The execution agent prepared a transaction to ${actionText} because "${market.question}" ${
        isDefensive ? "dropped into" : "moved into"
      } the configured risk zone.`
    : `PolySentinel is monitoring "${market.question}" and will ${actionText} with ${settledAmount} of capital once the threshold is crossed.`;
}

function pushTimeline(title, body) {
  const time = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  state.timeline.unshift({ title, body, time });
  state.timeline = state.timeline.slice(0, 10);
  renderTimeline();
}

function renderTimeline() {
  els.timeline.innerHTML = "";
  const template = document.querySelector("#timeline-item-template");

  state.timeline.forEach((entry) => {
    const fragment = template.content.cloneNode(true);
    fragment.querySelector(".timeline-time").textContent = entry.time;
    fragment.querySelector(".timeline-title").textContent = entry.title;
    fragment.querySelector(".timeline-body").textContent = entry.body;
    els.timeline.appendChild(fragment);
  });
}

function resetAgents() {
  agents[0].status = "Standby";
  agents[0].body = "Monitoring Polymarket for market regime shifts and probability spikes.";
  agents[0].evidence = "Standby for market movement.";
  agents[0].tone = "idle";

  agents[1].status = "Standby";
  agents[1].body = "Applying treasury policy constraints and veto logic before any capital moves.";
  agents[1].evidence = "Waiting for a research packet.";
  agents[1].tone = "idle";

  agents[2].status = "Standby";
  agents[2].body = "Simulating the next action and preparing the settlement path.";
  agents[2].evidence = "No transaction queued.";
  agents[2].tone = "idle";

  els.agentConsensus.textContent = "Standby";
  renderAgents();
}

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function meetsTrigger(probability) {
  return state.policy.direction === "below"
    ? probability <= state.policy.threshold
    : probability >= state.policy.threshold;
}

function getShockDelta(probability) {
  const target =
    state.policy.direction === "below"
      ? state.policy.threshold - 10
      : state.policy.threshold + 10;

  return target - probability;
}

async function runSentinel(triggeredByShock = false) {
  const market = getSelectedMarket();

  if (!market) {
    return;
  }

  const triggered = meetsTrigger(market.probability);
  const movement = market.probability - market.baselineProbability;
  const actionText = humanizeAction(state.policy.action);

  resetAgents();
  pushTimeline(
    "Sentinel armed",
    `Monitoring "${market.question}" for a ${
      state.policy.direction === "below" ? "drop below" : "move above"
    } ${state.policy.threshold}% threshold with ${state.policy.amount}% capital at stake.`
  );

  agents[0].status = "Analyzing";
  agents[0].body = `Current market probability is ${market.probability}%, with a ${
    movement >= 0 ? "+" : ""
  }${movement}% move versus baseline.`;
  agents[0].evidence = triggeredByShock
    ? "Synthetic market shock injected for the live demo."
    : "Using the latest market snapshot from the current feed.";
  agents[0].tone = triggered ? "alert" : "active";
  els.agentConsensus.textContent = "Research packet open";
  renderAgents();
  await sleep(700);

  agents[1].status = triggered ? "Escalating" : "Holding";
  agents[1].body = triggered
    ? `Threshold crossed. The policy recommends we ${actionText} to reduce downside exposure.`
    : `Threshold not crossed. Keep monitoring and wait for sharper market conviction before moving capital.`;
  agents[1].evidence = triggered
    ? `Risk appetite allows ${state.policy.amount}% of capital to move once ${humanizeApprovalClause(
        state.policy.approval
      )}.`
    : "No guardrail breach detected.";
  agents[1].tone = triggered ? "alert" : "positive";
  els.agentConsensus.textContent = triggered ? "Risk quorum engaged" : "Monitoring only";
  renderAgents();
  await sleep(700);

  agents[2].status = triggered ? "Ready" : "Idle";
  agents[2].body = triggered
    ? `Prepared a simulated route to ${actionText}, with slippage and gas estimates ready for review.`
    : "No transaction queued because the market signal remains within policy bounds.";
  agents[2].evidence =
    state.policy.approval === "auto" && triggered
      ? "Auto-execution is enabled. Transaction can be submitted immediately."
      : "Execution remains in simulation mode for the demo.";
  agents[2].tone = triggered ? "positive" : "idle";
  els.agentConsensus.textContent = triggered ? "Action approved" : "Standby";
  renderAgents();
  renderExecution(triggered);

  if (triggered) {
    pushTimeline(
      "Risk event detected",
      `"${market.question}" moved to ${market.probability}%, which crossed the policy threshold. PolySentinel recommended ${actionText}.`
    );
  } else {
    pushTimeline(
      "No action taken",
      `The watched market is at ${market.probability}%, so PolySentinel kept the portfolio in monitoring mode.`
    );
  }
}

function updatePolicyFromControls() {
  state.selectedMarketId = els.marketSelect.value;
  state.policy.direction = els.directionSelect.value;
  state.policy.threshold = Number.parseInt(els.thresholdRange.value, 10);
  state.policy.action = els.actionSelect.value;
  state.policy.amount = Number.parseInt(els.amountRange.value, 10);
  state.policy.approval = els.approvalSelect.value;
  els.thresholdLabel.textContent = `${state.policy.threshold}%`;
  els.amountLabel.textContent = `${state.policy.amount}%`;
  updateSummary();
  renderWatchlist();
  renderExecution();
  subscribeToSelectedMarket();
}

function applyPolicyDraft(draft) {
  if (typeof draft.direction === "string") {
    state.policy.direction = draft.direction;
  }

  if (Number.isFinite(draft.threshold)) {
    state.policy.threshold = Math.max(5, Math.min(95, draft.threshold));
  }

  if (Number.isFinite(draft.amount)) {
    state.policy.amount = Math.max(5, Math.min(60, draft.amount));
  }

  if (typeof draft.action === "string") {
    state.policy.action = draft.action;
  }

  if (typeof draft.approval === "string") {
    state.policy.approval = draft.approval;
  }

  els.directionSelect.value = state.policy.direction;
  els.thresholdRange.value = String(state.policy.threshold);
  els.actionSelect.value = state.policy.action;
  els.amountRange.value = String(state.policy.amount);
  els.approvalSelect.value = state.policy.approval;
  updatePolicyFromControls();
}

function parsePolicyPrompt() {
  const text = els.policyPrompt.value.toLowerCase();
  const draft = {};

  const thresholdMatch = text.match(/(above|below)\s+(\d{1,2})%/);

  if (thresholdMatch) {
    draft.direction = thresholdMatch[1] === "above" ? "above" : "below";
    draft.threshold = Number.parseInt(thresholdMatch[2], 10);
  } else if (text.includes("rise above")) {
    draft.direction = "above";
  } else if (text.includes("fall below")) {
    draft.direction = "below";
  }

  const amountMatch = text.match(/(\d{1,2})%\s+(?:of\s+)?(?:treasury|portfolio|capital)/);
  if (amountMatch) {
    draft.amount = Number.parseInt(amountMatch[1], 10);
  }

  if (text.includes("usdc") || text.includes("stables")) {
    draft.action = "rotate-stables";
  } else if (text.includes("hedge")) {
    draft.action = "hedge-eth";
  } else if (text.includes("pause")) {
    draft.action = "pause-strategy";
  } else if (text.includes("add eth") || text.includes("increase eth")) {
    draft.action = "increase-eth";
  }

  if (text.includes("human approval")) {
    draft.approval = "human";
  } else if (text.includes("auto execute") || text.includes("automatic")) {
    draft.approval = "auto";
  } else if (text.includes("risk approval") || text.includes("quorum")) {
    draft.approval = "quorum";
  }

  applyPolicyDraft(draft);
  pushTimeline(
    "Policy drafted",
    "PolySentinel converted the natural-language rule into a structured monitoring policy."
  );
}

function loadTreasuryTemplate() {
  const templateText =
    "If major macro risk odds rise above 60%, hedge 25% of portfolio capital and require human approval.";
  const candidate = state.markets.find((market) => market.probability < 55) ?? state.markets[0];

  if (candidate) {
    state.selectedMarketId = candidate.id;
    renderMarketSelect();
    renderWatchlist();
  }

  els.policyPrompt.value = templateText;
  applyPolicyDraft({
    direction: "above",
    threshold: 60,
    amount: 25,
    action: "hedge-eth",
    approval: "human",
  });
  pushTimeline(
    "Template loaded",
    "Loaded the treasury defense template for a sharper macro-risk workflow."
  );
}

function nudgeSelectedMarket(delta) {
  const market = getSelectedMarket();

  if (!market) {
    return;
  }

  market.probability = Math.max(1, Math.min(99, market.probability + delta));
  renderWatchlist();
  renderExecution();
}

function closeSocket() {
  if (state.socketHeartbeat) {
    window.clearInterval(state.socketHeartbeat);
    state.socketHeartbeat = null;
  }

  if (state.socket) {
    state.socket.close();
    state.socket = null;
  }
}

function subscribeToSelectedMarket() {
  closeSocket();

  const market = getSelectedMarket();
  const yesTokenId = market?.tokenIds?.[0];

  if (!yesTokenId || state.feedMode === "Demo fallback") {
    return;
  }

  try {
    const socket = new WebSocket("wss://ws-subscriptions-clob.polymarket.com/ws/market");
    state.socket = socket;

    socket.addEventListener("open", () => {
      socket.send(
        JSON.stringify({
          assets_ids: [yesTokenId],
          type: "market",
          custom_feature_enabled: true,
        })
      );

      state.socketHeartbeat = window.setInterval(() => {
        if (socket.readyState === WebSocket.OPEN) {
          socket.send("PING");
        }
      }, 10000);

      els.feedModePill.textContent = "Live WebSocket";
    });

    socket.addEventListener("message", (event) => {
      if (typeof event.data !== "string" || event.data === "PONG") {
        return;
      }

      let payload;

      try {
        payload = JSON.parse(event.data);
      } catch {
        return;
      }

      const activeMarket = getSelectedMarket();

      if (!activeMarket) {
        return;
      }

      if (payload.event_type === "best_bid_ask") {
        const bestBid = Number.parseFloat(payload.best_bid ?? "0");
        const bestAsk = Number.parseFloat(payload.best_ask ?? "0");
        const midpoint = bestAsk > 0 ? ((bestBid + bestAsk) / 2) * 100 : bestBid * 100;
        activeMarket.probability = Math.round(midpoint);
        renderWatchlist();
        renderExecution();
      }

      if (payload.event_type === "last_trade_price") {
        const price = Number.parseFloat(payload.price ?? "0") * 100;
        activeMarket.probability = Math.round(price);
        renderWatchlist();
        renderExecution();
      }
    });

    socket.addEventListener("error", () => {
      els.feedModePill.textContent = state.feedMode;
    });

    socket.addEventListener("close", () => {
      els.feedModePill.textContent = state.feedMode;
      if (state.socketHeartbeat) {
        window.clearInterval(state.socketHeartbeat);
        state.socketHeartbeat = null;
      }
    });
  } catch (error) {
    console.warn("Unable to connect to the market socket.", error);
  }
}

function bindEvents() {
  [
    els.marketSelect,
    els.directionSelect,
    els.thresholdRange,
    els.actionSelect,
    els.amountRange,
    els.approvalSelect,
  ].forEach((element) => {
    element.addEventListener("input", updatePolicyFromControls);
    element.addEventListener("change", updatePolicyFromControls);
  });

  els.parseButton.addEventListener("click", parsePolicyPrompt);
  els.resetButton.addEventListener("click", () => {
    els.policyPrompt.value =
      "If ETF approval odds fall below 35%, move 30% treasury to USDC and require risk approval.";
    applyPolicyDraft({
      direction: "below",
      threshold: 35,
      amount: 30,
      action: "rotate-stables",
      approval: "quorum",
    });
    resetAgents();
  });
  els.templateButton.addEventListener("click", loadTreasuryTemplate);
  els.armButton.addEventListener("click", () => {
    runSentinel(false);
  });
  els.shockButton.addEventListener("click", async () => {
    const market = getSelectedMarket();

    if (!market) {
      return;
    }

    nudgeSelectedMarket(getShockDelta(market.probability));
    pushTimeline(
      "Market shock simulated",
      "Injected a synthetic probability jump so the agent chamber can show the trigger path in the demo."
    );
    await runSentinel(true);
  });
  els.runDemoButton.addEventListener("click", async () => {
    try {
      pushTimeline(
        "Guided demo started",
        "Loading the treasury defense playbook and walking through a threshold breach."
      );
      loadTreasuryTemplate();
      await sleep(150);
      await runSentinel(false);
      const market = getSelectedMarket();

      if (market) {
        nudgeSelectedMarket(getShockDelta(market.probability));
      }

      await runSentinel(true);
    } catch (error) {
      console.error("Guided demo failed.", error);
      pushTimeline(
        "Guided demo failed",
        error instanceof Error ? error.message : "Unknown guided demo failure."
      );
    }
  });
  els.clearLogButton.addEventListener("click", () => {
    state.timeline = [];
    renderTimeline();
  });
}

async function init() {
  renderAgents();
  renderTimeline();
  bindEvents();
  updatePolicyFromControls();
  pushTimeline(
    "Console booted",
    "PolySentinel initialized. Waiting for live markets or demo data before arming the first policy."
  );
  await fetchMarkets();
}

window.addEventListener("beforeunload", closeSocket);
void init();
