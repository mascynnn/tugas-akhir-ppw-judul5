/* ========== VARIABLES ========== */
const expressionEl = document.getElementById("expression");
const previewEl = document.getElementById("preview");
const historyBox = document.getElementById("historyBox");
const memoryDisplay = document.getElementById("memoryDisplay");

let expr = "";
let history = JSON.parse(localStorage.getItem("history")) || [];
let memory = Number(localStorage.getItem("memory")) || 0;

/* ========== INIT ========== */
updateHistory();
updateMemoryDisplay();

/* ========== THEME HANDLING ========== */
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.checked = true;
}

themeToggle.addEventListener("change", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("theme", themeToggle.checked ? "dark" : "light");
});

/* ========== DISPLAY UPDATE ========== */
function updateDisplay() {
    expressionEl.textContent = expr || "0";

    try {
        let result = eval(expr);
        if (!isNaN(result)) {
            previewEl.textContent = "= " + result;
        }
    } catch {
        previewEl.textContent = "";
    }
}

/* ========== HISTORY ========== */
function updateHistory() {
    historyBox.innerHTML = history.length
        ? history.map(h => `<div>${h}</div>`).join("")
        : "History";
}

function saveHistory() {
    localStorage.setItem("history", JSON.stringify(history));
}

/* ========== MEMORY DISPLAY ========== */
function updateMemoryDisplay() {
    memoryDisplay.textContent = "M = " + memory;

    memoryDisplay.classList.add("flash");
    setTimeout(() => memoryDisplay.classList.remove("flash"), 300);

    localStorage.setItem("memory", memory);
}

/* ========== BUTTON ANIMATIONS (Ripple) ========== */
document.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", function (e) {
        const ripple = document.createElement("span");
        ripple.classList.add("ripple");
        this.appendChild(ripple);

        setTimeout(() => ripple.remove(), 400);
    });
});

/* ========== BUTTON FUNCTIONS ========== */

// NUMBERS
document.querySelectorAll("[data-num]").forEach(btn => {
    btn.addEventListener("click", () => {
        expr += btn.dataset.num;
        previewEl.classList.remove("big-result");
        updateDisplay();
    });
});

// DECIMAL
document.querySelector("[data-decimal]").addEventListener("click", () => {
    expr += ".";
    updateDisplay();
});

// OPERATORS
document.querySelectorAll("[data-op]").forEach(btn => {
    btn.addEventListener("click", () => {
        expr += btn.dataset.op;
        previewEl.classList.remove("big-result");
        updateDisplay();
    });
});

// CLEAR ALL
document.querySelector("[data-action='clear']").addEventListener("click", () => {
    expr = "";
    previewEl.textContent = "= 0";
    previewEl.classList.remove("big-result");
    updateDisplay();
});

// CLEAR LAST
document.querySelector("[data-action='clear-entry']").addEventListener("click", () => {
    expr = expr.slice(0, -1);
    updateDisplay();
});

// PLUS-MINUS
document.querySelector("[data-action='plusminus']").addEventListener("click", () => {
    try {
        let val = eval(expr);
        expr = String(val * -1);
        updateDisplay();
    } catch {}
});

// MEMORY FUNCTIONS
document.querySelectorAll("[data-mem]").forEach(btn => {
    btn.addEventListener("click", () => {
        let act = btn.dataset.mem;

        if (act === "M+") memory += eval(expr || "0");
        if (act === "M-") memory -= eval(expr || "0");
        if (act === "MR") expr = String(memory);
        if (act === "MC") memory = 0;

        updateMemoryDisplay();
        updateDisplay();
    });
});

// EQUAL
document.querySelector("[data-action='equal']").addEventListener("click", () => {
    try {
        let result = eval(expr);

        previewEl.textContent = "= " + result;
        previewEl.classList.add("big-result");

        let record = expr + " = " + result;
        history.unshift(record);
        history = history.slice(0, 5);
        updateHistory();
        saveHistory();

        expr = String(result);
    } catch {
        previewEl.textContent = "Error";
    }
});

document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    history = [];
    localStorage.removeItem("history");
    updateHistory();
});

// KEYBOARD SUPPORT
document.addEventListener("keydown", e => {
    if (!isNaN(e.key)) expr += e.key;
    if (["+", "-", "*", "/"].includes(e.key)) expr += e.key;
    if (e.key === "Enter") document.querySelector("[data-action='equal']").click();
    if (e.key === "Backspace") expr = expr.slice(0, -1);

    previewEl.classList.remove("big-result");
    updateDisplay();
});