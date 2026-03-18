/**
 * ticketSummary.js
 * ------------------------------------------------------------
 * Features:
 *  1) Copy formatted ticket summary to clipboard (supports dynamic fields)
 *  2) Quick "Call disconnected" note helper for Troubleshooting textarea
 *  3) Dynamic "+" tab fields: add/remove with X button, single-add constraints
 *  4) Domain -> datalist filter for Global Search templates
 *
 * This file is designed for classic <script> usage (non-module),
 * matching inline onclick handlers in app.html.
 */

/* =========================
 * Shared DOM helpers
 * ========================= */

const $id = (id) => document.getElementById(id);
const bySelector = (sel, root = document) => root.querySelector(sel);
const bySelectorAll = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function getValue(id) {
  const el = $id(id);
  return (el?.value ?? "").trim();
}

function getLabelText(forId, fallback) {
  const label = bySelector(`label[for="${forId}"]`);
  return (label?.textContent ?? fallback).trim();
}

/**
 * Clipboard copy with fallback for older browsers / restricted contexts.
 */
async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

/* =========================
 * 1) Ticket summary copy
 * ========================= */

async function copySummary() {
  // Base fields
  const employeeId = getValue("employeeId") || "N/A";
  const username = getValue("username") || "N/A";
  const domain = getValue("domain") || "N/A";
  const callback = getValue("callback") || "N/A";

  // Optional dynamic singles if present in DOM
  const dynamicSingles = [
    { id: "machine", fallback: "💻 Machine name:" },
    { id: "mailaddress", fallback: "📬 Mailing Address:" },
    { id: "workhours", fallback: "⏱️ WorkHours:" },
    { id: "manager", fallback: "👤 Manager:" },
  ];

  const dynamicLines = [];

  for (const { id, fallback } of dynamicSingles) {
    const el = $id(id);
    if (!el) continue;

    const label = getLabelText(id, fallback);
    const value = (el.value ?? "").trim();
    dynamicLines.push(`${label} ${value}`);
  }

  // Multiple default fields: default, default-2, default-3...
  const defaultNodes = bySelectorAll('input[id^="default"], textarea[id^="default"]');
  for (const el of defaultNodes) {
    const label = getLabelText(el.id, "➕ Default:");
    const value = (el.value ?? "").trim();
    dynamicLines.push(`${label} ${value}`);
  }

  const issue = getValue("issue") || "N/A";
  const troubleshooting = getValue("troubleshooting") || "N/A";

  // Verification Steps: uses global `summary` created by workflow.js
  const verificationSteps =
    typeof summary !== "undefined" && Array.isArray(summary) && summary.length
      ? summary.join("\n")
      : "N/A";

  const lines = [
    `⭐ User ID: ${employeeId}`,
    `👤 Contact: ${username}`,
    `🌐 Domain: ${domain}`,
    `📞 Callback Number: ${callback}`,
    ...dynamicLines,
    "",
    "🔧 Issue:",
    issue,
    "",
    "📑 Verification Steps:",
    verificationSteps,
    "",
    "🔍 Troubleshooting:",
    troubleshooting,
  ];

  const fullSummary = lines.join("\n").trim();

  try {
    await copyToClipboard(fullSummary);
    alert("✅ Summary copied to clipboard!");
  } catch {
    alert("❌ Unable to copy summary. Please copy manually.");
  }
}

/* =========================
 * 2) Call disconnected helper
 * ========================= */

function addCallDisconnectedNote() {
  const ta = $id("troubleshooting");
  if (!ta) return;

  const note = "Call Disconnected!call ended, Callback approved by Teamlead: ";
  const current = ta.value ?? "";

  // Add newline only if there is existing content
  ta.value = current.trim().length ? `${current.replace(/\s*$/, "")}\n${note}` : note;

  // Put cursor at end to quickly type the Teamlead name
  ta.focus();
  ta.selectionStart = ta.selectionEnd = ta.value.length;
}

/* =========================
 * 3) Dynamic "+" fields (add/remove)
 * ========================= */

(() => {
  const tabBtn = $id("addFieldTab");
  const menu = $id("addFieldMenu");
  const bucket = $id("dynamicFieldsContainer");
  if (!tabBtn || !menu || !bucket) return;

  // Types that can only be added once
  const singleAddTypes = new Set(["machine", "escalation", "manager"]);

  // Track whether each single-add type has been added
  const addedOnce = {
    machine: false,
    escalation: false,
    manager: false,
  };

  // Track what menu type created what control id (for correct re-enable behavior)
  const idToType = new Map();

  // Counter for empty/default fields
  let emptyCount = 0;

  const setMenuVisible = (visible) => {
    if (visible) {
      menu.removeAttribute("hidden");
      tabBtn.setAttribute("aria-expanded", "true");
    } else {
      menu.setAttribute("hidden", "");
      tabBtn.setAttribute("aria-expanded", "false");
    }
  };

  tabBtn.addEventListener("click", () => setMenuVisible(menu.hasAttribute("hidden")));

  // Close menu when clicking outside
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !tabBtn.contains(e.target)) {
      if (!menu.hasAttribute("hidden")) setMenuVisible(false);
    }
  });

  function setMenuItemDisabled(type, disabled) {
    if (type === "empty") return; // empty is always allowed

    const item = bySelector(`.tab-menu-item[data-type="${type}"]`, menu);
    if (!item) return;

    if (disabled) item.setAttribute("disabled", "true");
    else item.removeAttribute("disabled");
  }

  function createField({ id, label, placeholder = "", controlType = "text" }) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    wrap.dataset.dynamic = "true";

    if (label) {
      const lab = document.createElement("label");
      lab.setAttribute("for", id);
      lab.textContent = label;
      wrap.appendChild(lab);
    }

    // Inline row: control + remove button
    const row = document.createElement("div");
    row.className = "field-inline";

    const control =
      controlType === "textarea"
        ? document.createElement("textarea")
        : Object.assign(document.createElement("input"), { type: controlType });

    control.id = id;
    control.placeholder = placeholder;

    const btnRemove = document.createElement("button");
    btnRemove.type = "button";
    btnRemove.className = "field-remove";
    btnRemove.setAttribute("aria-label", `Remove ${id}`);
    btnRemove.title = "Remove";
    btnRemove.textContent = "×";
    btnRemove.dataset.forId = id;

    row.append(control, btnRemove);
    wrap.appendChild(row);

    return wrap;
  }

  function removeFieldByControlId(controlId) {
    const control = $id(controlId);
    if (!control) return;

    (control.closest(".field") ?? control).remove();

    const type = idToType.get(controlId);
    idToType.delete(controlId);
    if (!type) return;

    if (type === "machine" || type === "manager") {
      addedOnce[type] = false;
      setMenuItemDisabled(type, false);
      return;
    }

    if (type === "escalation") {
      // Escalation creates 2 controls: mailaddress + workhours.
      // Only re-enable escalation if BOTH are gone.
      if (!$id("mailaddress") && !$id("workhours")) {
        addedOnce.escalation = false;
        setMenuItemDisabled("escalation", false);
      }
    }

    // type === "empty": no menu state to restore
  }

  function addByType(type) {
    // Enforce single-add types
    if (singleAddTypes.has(type) && addedOnce[type]) return;

    if (type === "machine") {
      bucket.appendChild(
        createField({
          id: "machine",
          label: "💻 Machine name:",
          placeholder: "DESKTOP-ABC123",
        })
      );

      addedOnce.machine = true;
      setMenuItemDisabled("machine", true);
      idToType.set("machine", "machine");
      return;
    }

    if (type === "escalation") {
      bucket.appendChild(
        createField({
          id: "mailaddress",
          label: "📬 Mailing Address:",
          placeholder: "123 Main St, City, ST 00000",
        })
      );

      bucket.appendChild(
        createField({
          id: "workhours",
          label: "⏱️ WorkHours:",
          placeholder: "Mon-Fri 9:00–17:00",
        })
      );

      addedOnce.escalation = true;
      setMenuItemDisabled("escalation", true);
      idToType.set("mailaddress", "escalation");
      idToType.set("workhours", "escalation");
      return;
    }

    if (type === "manager") {
      bucket.appendChild(
        createField({
          id: "manager",
          label: "👤 Manager:",
          placeholder: "Manager Name",
        })
      );

      addedOnce.manager = true;
      setMenuItemDisabled("manager", true);
      idToType.set("manager", "manager");
      return;
    }

    // type === "empty" => default, default-2, ...
    emptyCount += 1;
    const id = emptyCount === 1 ? "default" : `default-${emptyCount}`;
    const label = `➕ Default${emptyCount === 1 ? "" : ` ${emptyCount}`}:`;

    bucket.appendChild(createField({ id, label, placeholder: "Enter value" }));
    idToType.set(id, "empty");
  }

  // Menu click: add field if enabled
  menu.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-menu-item");
    if (!btn || btn.hasAttribute("disabled")) return;

    const type = btn.getAttribute("data-type");
    if (!type) return;

    addByType(type);
    setMenuVisible(false);
  });

  // Delegated remove handler
  bucket.addEventListener("click", (e) => {
    const btn = e.target.closest(".field-remove");
    if (!btn) return;

    e.preventDefault();
    e.stopPropagation();

    const controlId = btn.dataset.forId;
    if (controlId) removeFieldByControlId(controlId);
  });

  /**
   * Expose a reset hook so workflow.js resetFlow() can restore the "+" menu state.
   * This prevents single-add items staying disabled after a DOM-only reset.
   */
  window.resetDynamicFieldMenu = function resetDynamicFieldMenu() {
    // Reset internal state
    addedOnce.machine = false;
    addedOnce.escalation = false;
    addedOnce.manager = false;

    idToType.clear();
    emptyCount = 0;

    // Re-enable single-add menu items
    ["machine", "escalation", "manager"].forEach((type) => setMenuItemDisabled(type, false));
  };
})();

/* =========================
 * 4) Domain -> datalist filter
 * ========================= */

(() => {
  const domainSelect = $id("domain");
  const datalist = $id("globalSearchList");
  const searchInput = $id("globalSearch");
  if (!domainSelect || !datalist) return;

  // Capture initial options so we can restore when domain=""
  const originalOptions = bySelectorAll("option", datalist)
    .map((opt) => opt.value)
    .filter(Boolean);

  // Domain -> allowed templates (must match datalist option values exactly)
  const domainToTemplates = {
    external: ["[CVS] Vendors Verification Process"],
    caremark: ["[CVS] Clients Verification Process"],
    retail: ["[RSSC] Retail Verification Method"],
    clinic: ["[CVS] Minute Clinic Medical Directors Verification Process"],
    Aetna: [
      "[ITSC - ALL] Traditional Verification Process",
      "[AETH] How to: Update / Remove Credential ID",
      "[ITSC - ALL] How to: Add / Re-Register Microsoft Authenticator",
    ],
    "": originalOptions,
  };

  function renderDatalist(values) {
    datalist.innerHTML = "";
    for (const v of values) {
      const opt = document.createElement("option");
      opt.value = v;
      datalist.appendChild(opt);
    }
  }

  function applyFilter(domainValue) {
    const allowed = Object.prototype.hasOwnProperty.call(domainToTemplates, domainValue)
      ? domainToTemplates[domainValue]
      : originalOptions;

    renderDatalist(allowed);

    // Clear invalid selection after domain change
    if (searchInput?.value && !allowed.includes(searchInput.value)) {
      searchInput.value = "";
    }
  }

  domainSelect.addEventListener("change", (e) => applyFilter(e.target.value));
  applyFilter(domainSelect.value);
})();

/* =========================
 * Expose functions used by inline onclick handlers
 * ========================= */

window.copySummary = copySummary;
window.addCallDisconnectedNote = addCallDisconnectedNote;
