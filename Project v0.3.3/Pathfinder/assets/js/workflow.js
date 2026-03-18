// ============================================================
// WORKFLOW ENGINE + SEARCH BAR
// ============================================================

// -------------------------
// State
// -------------------------
let currentFlowName = "standardVerification";
let currentStep = 0;

// Step 1 requires START before YES/NO is allowed
let workflowStarted = false;

// Global verification summary so other files (ticketSummary.js) can read it.
// Using var attaches to window in classic script mode.
var summary = [];

// -------------------------
// Flow helpers
// -------------------------
function getCurrentFlow() {
  return flowcharts[currentFlowName];
}

function getCurrentStep() {
  return getCurrentFlow().steps[currentStep];
}

function updateFlowIndicator() {
  const flow = getCurrentFlow();
  const el = document.getElementById("flowIndicator");
  if (el) el.textContent = `🔹 ${flow.name}`;
}

function updateProgress() {
  const flow = getCurrentFlow();
  const progress = ((currentStep + 1) / flow.steps.length) * 100;

  const bar = document.getElementById("progressBar");
  const stepInd = document.getElementById("stepIndicator");

  if (bar) bar.style.width = `${progress}%`;
  if (stepInd) stepInd.textContent = String(currentStep + 1);
}

// -------------------------
// UI rendering
// -------------------------
function displayCurrentStep() {
  const step = getCurrentStep();
  const content = document.getElementById("workflowContent");
  if (!content) return;

  // Step 1 pre-start view: show START button, block YES/NO until started
  if (currentStep === 0 && !workflowStarted) {
    content.innerHTML = `
      <div class="question-box">
        <div class="question-text">Step ${currentStep + 1}: ${step.question}</div>
        <div class="button-group">
          <button class="btn btn-start" type="button" onclick="handleStart()">START</button>
        </div>
      </div>
    `;
    return;
  }

  // Default view (YES/NO enabled)
  content.innerHTML = `
    <div class="question-box">
      <div class="question-text">Step ${currentStep + 1}: ${step.question}</div>
      <div class="button-group">
        <button class="btn btn-yes" type="button" onclick="handleAnswer('yes')">✓ YES</button>
        <button class="btn btn-no" type="button" onclick="handleAnswer('no')">✗ NO</button>
      </div>
    </div>
  `;
}

function showCompletion(endType) {
  const content = document.getElementById("workflowContent");
  if (!content) return;

  let message = "Flow completed.";
  let icon = "ℹ️";

  if (endType === "END_SUCCESS") {
    icon = "✅";
    message = "Verification completed successfully! Proceed with account management.";
  } else if (endType === "END_MANAGER") {
    icon = "⚠️";
    message = "Caller advised to contact their manager for assistance.";
  }

  content.innerHTML = `
    <div class="question-box completed">
      <h2>${icon} Flow Completed</h2>
      <p>${message}</p>
      <div class="button-group" style="margin-top: 18px;">
        <button class="btn btn-start" type="button" onclick="resetFlow()">🔄 Reset Flow</button>
      </div>
    </div>
  `;
}

// -------------------------
// Summary rendering
// -------------------------
function updateSummary() {
  const summaryDisplay = document.getElementById("summaryDisplay");
  const summaryText = document.getElementById("summaryText");
  if (!summaryDisplay || !summaryText) return;

  if (summary.length > 0) {
    summaryDisplay.style.display = "block";
    summaryText.innerHTML = summary.join("<br>");
  } else {
    summaryDisplay.style.display = "none";
    summaryText.innerHTML = "";
  }
}

// -------------------------
// Actions
// -------------------------
function handleStart() {
  // Only valid on Step 1 (index 0)
  if (currentStep !== 0) return;

  workflowStarted = true;
  displayCurrentStep();
  updateProgress();
  updateFlowIndicator();
}

function handleAnswer(answer) {
  // Block answering Step 1 until START has been clicked
  if (currentStep === 0 && !workflowStarted) return;

  const step = getCurrentStep();
  const text = answer === "yes" ? step.yesText : step.noText;
  const nextStep = answer === "yes" ? step.yesNext : step.noNext;

  // Add to verification summary
  summary.push(`${answer === "yes" ? "✓" : "✗"} ${text}`);

  // Navigate
  if (typeof nextStep === "string") {
    if (nextStep.startsWith("END_")) {
      showCompletion(nextStep);
    } else {
      currentStep += 1;
      displayCurrentStep();
    }
  } else if (typeof nextStep === "object" && nextStep) {
    currentFlowName = nextStep.flow;
    currentStep = nextStep.step;
    displayCurrentStep();
  }

  updateSummary();
  updateProgress();
  updateFlowIndicator();
}

// -------------------------
// Reset
// -------------------------
function resetFlow() {
  // Workflow state reset
  currentFlowName = "standardVerification";
  currentStep = 0;
  summary = [];
  workflowStarted = false;

  // Ticket Summary fields reset
  const setVal = (id, val = "") => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };

  setVal("employeeId");
  setVal("username");
  setVal("callback");
  setVal("issue");
  setVal("troubleshooting");

  // Reset domain dropdown to default
  const domain = document.getElementById("domain");
  if (domain) domain.value = "";

  // Remove dynamic fields
  const dyn = document.getElementById("dynamicFieldsContainer");
  if (dyn) dyn.innerHTML = "";

  // Restore dynamic field menu state (hook from ticketSummary.js)
  if (typeof window.resetDynamicFieldMenu === "function") {
    window.resetDynamicFieldMenu();
  }

  // Hide verification steps block and clear its content
  const sd = document.getElementById("summaryDisplay");
  const st = document.getElementById("summaryText");
  if (sd) sd.style.display = "none";
  if (st) st.innerHTML = "";

  // Re-render workflow UI
  displayCurrentStep();
  updateProgress();
  updateFlowIndicator();
}

// -------------------------
// Simple Search Wiring (optional)
// NOTE: app.html currently has no #globalSearchBtn, so this exits early.
// -------------------------
(() => {
  const input = document.getElementById("globalSearch");
  const btn = document.getElementById("globalSearchBtn");
  if (!input || !btn) return;

  const performSearch = () => {
    const q = (input.value ?? "").trim();
    if (!q) {
      input.focus();
      return;
    }

    console.log("[Search]", q);

    const issue = document.getElementById("issue");
    if (issue) {
      issue.value = (issue.value ? `${issue.value}\n` : "") + `Search: ${q}`;
    }
  };

  btn.addEventListener("click", performSearch);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") performSearch();
  });
})();

// -------------------------
// Initialize workflow
// -------------------------
document.addEventListener("DOMContentLoaded", () => {
  displayCurrentStep();
  updateProgress();
  updateFlowIndicator();
});
