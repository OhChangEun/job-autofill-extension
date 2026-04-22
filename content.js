// content.js — scans forms, calls AI mapper, and fills fields
// profile 데이터와 OPENAI_API_KEY는 profile.js에서 로드됩니다 (manifest.json 참조)

// ---------------------------------------------------------------------------
// Step 1: Scan the page and collect form field metadata
// ---------------------------------------------------------------------------
function scanFormFields() {
  const selector =
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]), textarea, select';
  const elements = Array.from(document.querySelectorAll(selector));

  return elements.map((el, index) => {
    const label = resolveLabel(el);
    return {
      index,
      element: el, // kept in memory, NOT serialised to AI
      type:
        el.tagName.toLowerCase() === "input"
          ? el.type || "text"
          : el.tagName.toLowerCase(),
      tag: el.tagName.toLowerCase(),
      label,
      placeholder: el.placeholder || "",
      name: el.name || el.id || "",
      ariaLabel: el.getAttribute("aria-label") || "",
      nearbyText: getNearbyText(el),
    };
  });
}

// Find the label text associated with a form element
function resolveLabel(el) {
  // 1. <label for="id">
  if (el.id) {
    const labelEl = document.querySelector(`label[for="${el.id}"]`);
    if (labelEl) return labelEl.innerText.trim();
  }
  // 2. Wrapping <label>
  const closestLabel = el.closest("label");
  if (closestLabel) return closestLabel.innerText.trim();
  // 3. aria-labelledby
  const labelledBy = el.getAttribute("aria-labelledby");
  if (labelledBy) {
    const ref = document.getElementById(labelledBy);
    if (ref) return ref.innerText.trim();
  }
  return "";
}

// Grab visible nearby text (preceding sibling / parent text) as a hint
function getNearbyText(el) {
  const candidates = [];
  // Previous sibling text
  let prev = el.previousElementSibling;
  if (prev) candidates.push(prev.innerText?.trim() || "");
  // Parent's direct text nodes
  const parent = el.parentElement;
  if (parent) {
    const parentText = Array.from(parent.childNodes)
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent.trim())
      .join(" ")
      .trim();
    if (parentText) candidates.push(parentText);
  }
  return candidates.filter(Boolean).join(" | ").slice(0, 100);
}

// ---------------------------------------------------------------------------
// Step 2: GPT-4o-mini로 필드 인덱스 → profile 키 매핑
// ---------------------------------------------------------------------------
async function callAI(fields) {
  if (!OPENAI_API_KEY || OPENAI_API_KEY === "여기에_API_키_입력") {
    throw new Error("OPENAI_API_KEY가 설정되지 않았습니다. content.js 상단에 API 키를 입력하세요.");
  }

  // 긴 텍스트 필드는 키 이름만 전달 (토큰 절약)
  const LONG_KEYS = new Set(["work_detail", "edu_detail", "motivation"]);
  const profileSummary = Object.entries(profile)
    .map(([k, v]) => LONG_KEYS.has(k) ? `${k}: (긴 텍스트)` : `${k}: "${v}"`)
    .join("\n");

  const fieldsSummary = fields
    .map((f) => `[${f.index}] type=${f.type} tag=${f.tag} label="${f.label}" placeholder="${f.placeholder}" name="${f.name}" nearby="${f.nearbyText}"`)
    .join("\n");

  const prompt = `You are a form autofill assistant for Korean job applications.
Your job is to map each form field to the correct profile KEY NAME.

Available profile keys and their values:
${profileSummary}

Form fields:
${fieldsSummary}

IMPORTANT: Return the profile KEY NAME, NOT the value.
Example: if field [3] asks for 이름 and profile has  name: "오창은", return {"3": "name"}
Correct:   {"3": "name"}
WRONG:     {"3": "오창은"}

Rules:
- Return ONLY valid JSON: {"fieldIndex": "profileKeyName", ...}
- Values must be exact profile key names from the list above
- Only map fields you are confident about; omit uncertain ones
- For radio buttons, map only if this specific option's value or label matches the profile value
- Do not map file upload fields`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
      max_tokens: 600,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`OpenAI API 오류 ${res.status}: ${err?.error?.message || res.statusText}`);
  }

  const data = await res.json();
  const raw = JSON.parse(data.choices[0].message.content);

  // 키를 숫자로 변환
  const mapping = {};
  for (const [k, v] of Object.entries(raw)) {
    mapping[parseInt(k, 10)] = v;
  }
  return mapping;
}

// ---------------------------------------------------------------------------
// Step 3: Fill a single element with the correct profile value
// ---------------------------------------------------------------------------
function fillField(field, profileKey) {
  const value = profile[profileKey];
  if (value === undefined || value === null) return false;

  const el = field.element;

  if (field.type === "radio") {
    return fillRadio(el, value);
  }

  if (field.type === "checkbox") {
    return fillCheckbox(el, value);
  }

  if (field.tag === "select") {
    return fillSelect(el, value);
  }

  if (field.tag === "input" || field.tag === "textarea") {
    return fillTextLike(el, value);
  }

  return false;
}

// Fill <input type="radio"> — checks the button whose value/label matches profile value
function fillRadio(el, profileValue) {
  const target = String(profileValue).toLowerCase();
  const val = (el.value || "").toLowerCase();
  const label = (resolveLabel(el) || "").toLowerCase();

  const matches =
    val === target ||
    val.includes(target) ||
    target.includes(val) ||
    label === target ||
    label.includes(target);

  if (!matches) return false;

  el.checked = true;
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  return true;
}

// Fill <input type="checkbox"> — checks if profile value is truthy
function fillCheckbox(el, profileValue) {
  const shouldCheck =
    profileValue !== false &&
    profileValue !== "false" &&
    profileValue !== 0 &&
    profileValue !== "";

  if (el.checked === shouldCheck) return false;

  el.checked = shouldCheck;
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  return true;
}

// Fill <input> and <textarea>
function fillTextLike(el, value) {
  // Use native setter to bypass React / Vue controlled-component guards
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    el.tagName === "TEXTAREA"
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype,
    "value",
  )?.set;

  if (nativeInputValueSetter) {
    nativeInputValueSetter.call(el, value);
  } else {
    el.value = value;
  }

  // Dispatch events so frameworks (React, Vue, Angular) pick up the change
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }));
  return true;
}

// Fill <select> by matching option text or value
function fillSelect(el, value) {
  const lowerValue = String(value).toLowerCase();
  const matched = Array.from(el.options).find(
    (opt) =>
      opt.value.toLowerCase() === lowerValue ||
      opt.text.toLowerCase().includes(lowerValue),
  );

  if (!matched) return false;

  const nativeSelectValueSetter = Object.getOwnPropertyDescriptor(
    HTMLSelectElement.prototype,
    "value",
  )?.set;

  if (nativeSelectValueSetter) {
    nativeSelectValueSetter.call(el, matched.value);
  } else {
    el.value = matched.value;
  }

  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

// ---------------------------------------------------------------------------
// Main autofill orchestrator
// ---------------------------------------------------------------------------
async function runAutofill() {
  try {
    // 1. Collect fields
    const fields = scanFormFields();
    if (fields.length === 0) {
      return {
        success: false,
        error: "페이지에서 입력 필드를 찾을 수 없습니다.",
      };
    }

    // 2. Prepare serialisable metadata (no DOM elements)
    const fieldsMeta = fields.map(({ index, type, tag, label, placeholder, name, ariaLabel, nearbyText }) => ({
      index, type, tag, label, placeholder, name, ariaLabel, nearbyText,
    }));

    // 3. Get AI mapping
    const mapping = await callAI(fieldsMeta);

    // 4. Re-scan DOM for fresh element references
    // API 호출 중 React/Vue가 재렌더링해서 기존 element 참조가 detached됐을 수 있음
    const freshFields = scanFormFields();

    // 5. Fill matched fields
    let filled = 0;
    freshFields.forEach((field) => {
      const profileKey = mapping[field.index];
      if (profileKey && fillField(field, profileKey)) {
        filled++;
      }
    });

    return { success: true, filled, total: freshFields.length };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ---------------------------------------------------------------------------
// Message listener — popup sends { action: 'AUTOFILL' }
// ---------------------------------------------------------------------------
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.action === "AUTOFILL") {
    runAutofill().then(sendResponse);
  }
  return true; // 비동기 응답을 위해 채널 유지
});
