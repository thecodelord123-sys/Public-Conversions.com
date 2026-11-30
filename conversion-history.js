(function () {
    const pageName = window.location.pathname.split("/").pop() || "Conversions.html";
    if (pageName !== "Conversions.html" && pageName !== "Special.html") {
        return;
    }

    const storageKey = `conversionHistory:${pageName}`;
    const maximumEntries = 12;
    let entries = [];

    try {
        const storedEntries = JSON.parse(localStorage.getItem(storageKey) || "[]");
        entries = Array.isArray(storedEntries) ? storedEntries : [];
    } catch {
        entries = [];
    }

    const style = document.createElement("style");
    style.textContent = `
        .conversion-history {
            position: relative;
            z-index: 800;
            max-width: 720px;
            margin: 18px 0 28px;
            border: 1px solid rgba(255, 255, 255, 0.55);
            border-radius: 14px;
            padding: 16px;
            background: rgba(255, 255, 255, 0.18);
            box-shadow: 0 8px 20px rgba(40, 50, 70, 0.12);
        }

        .conversion-history-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
        }

        .conversion-history h2 {
            margin: 0;
            font-size: 22px;
            text-decoration: none;
            text-shadow: none;
        }

        .conversion-history-clear,
        .conversion-history-remove,
        .conversion-history-replay {
            margin: 0;
            padding: 8px 12px;
            border: 1px solid rgba(31, 46, 71, 0.18);
            border-radius: 9px;
            background: rgba(255, 255, 255, 0.6);
            color: #17283b;
            cursor: pointer;
            box-shadow: none;
        }

        .conversion-history-clear:disabled {
            cursor: not-allowed;
            opacity: 0.55;
        }

        .conversion-history-list {
            display: grid;
            position: static;
            width: auto;
            max-width: none;
            overflow: visible;
            box-sizing: border-box;
            gap: 8px;
            margin: 12px 0 0;
            padding: 0;
            list-style: none;
            border: 0;
            border-radius: 0;
            background: transparent;
            box-shadow: none;
            backdrop-filter: none;
        }

        .conversion-history-list li {
            float: none;
            border-radius: 9px;
        }

        .conversion-history-entry {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto;
            align-items: center;
            gap: 10px;
            margin: 0;
            border: 1px solid rgba(31, 46, 71, 0.12);
            border-radius: 9px;
            padding: 10px;
            background: rgba(255, 255, 255, 0.48);
            box-shadow: none;
        }

        .conversion-history-entry:hover {
            transform: none;
        }

        .conversion-history-result {
            min-width: 0;
            color: #17283b;
            overflow-wrap: anywhere;
        }

        .conversion-history-result small {
            display: block;
            margin-bottom: 3px;
            color: #536579;
        }

        .conversion-history-actions {
            display: flex;
            gap: 6px;
        }

        .conversion-history-empty {
            margin: 12px 0 0;
            color: #536579;
        }

        @media (max-width: 480px) {
            .conversion-history-entry {
                grid-template-columns: minmax(0, 1fr);
            }
        }
    `;
    document.head.append(style);

    const panel = document.createElement("section");
    panel.className = "conversion-history";
    panel.setAttribute("aria-labelledby", "conversionHistoryHeading");

    const header = document.createElement("div");
    header.className = "conversion-history-header";

    const heading = document.createElement("h2");
    heading.id = "conversionHistoryHeading";
    heading.textContent = "Recent conversions";

    const clearButton = document.createElement("button");
    clearButton.type = "button";
    clearButton.className = "conversion-history-clear";
    clearButton.textContent = "Clear all";

    const list = document.createElement("ul");
    list.className = "conversion-history-list";

    const empty = document.createElement("p");
    empty.className = "conversion-history-empty";
    empty.textContent = "Your recent conversions will appear here.";

    header.append(heading, clearButton);
    panel.append(header, list, empty);

    const search = document.querySelector(".site-search");
    const pageHeading = document.querySelector("h1");
    if (search && search.insertAdjacentElement) {
        search.insertAdjacentElement("afterend", panel);
    } else if (pageHeading) {
        pageHeading.insertAdjacentElement("afterend", panel);
    } else {
        document.body.prepend(panel);
    }

    function saveEntries() {
        localStorage.setItem(storageKey, JSON.stringify(entries));
    }

    function replayEntry(entry) {
        const input = document.getElementById(entry.inputId);
        if (!input) {
            return;
        }

        input.value = entry.value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.scrollIntoView({ behavior: "smooth", block: "center" });
        input.focus({ preventScroll: true });
    }

    function removeEntry(entryId) {
        entries = entries.filter((entry) => entry.id !== entryId);
        saveEntries();
        render();
    }

    function render() {
        list.replaceChildren();
        clearButton.disabled = entries.length === 0;
        empty.hidden = entries.length !== 0;

        entries.forEach((entry) => {
            const item = document.createElement("li");
            item.className = "conversion-history-entry";

            const result = document.createElement("div");
            result.className = "conversion-history-result";

            const label = document.createElement("small");
            label.textContent = entry.label;
            result.append(label, document.createTextNode(entry.result));

            const actions = document.createElement("div");
            actions.className = "conversion-history-actions";

            const replayButton = document.createElement("button");
            replayButton.type = "button";
            replayButton.className = "conversion-history-replay";
            replayButton.textContent = "Replay";
            replayButton.addEventListener("click", () => replayEntry(entry));

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "conversion-history-remove";
            removeButton.textContent = "Remove";
            removeButton.addEventListener("click", () => removeEntry(entry.id));

            actions.append(replayButton, removeButton);
            item.append(result, actions);
            list.append(item);
        });
    }

    clearButton.addEventListener("click", () => {
        entries = [];
        saveEntries();
        render();
    });

    function recordFromInput(input) {
        if (!input.value) {
            return;
        }

        const labelElement = document.querySelector(`label[for="${input.id}"]`);
        const label = labelElement ? labelElement.textContent.trim().replace(/:$/, "") : input.id;
        const suffix = input.id === "inputNumber" ? "" : input.id.replace("inputNumber", "");
        const resultElement = document.getElementById(`result${suffix}`);
        const result = resultElement ? resultElement.textContent.trim() : "";

        if (!result || result === "Answer will appear here" || result === "Enter a value") {
            return;
        }

        const duplicateIndex = entries.findIndex((entry) =>
            entry.inputId === input.id && entry.value === input.value && entry.result === result
        );
        if (duplicateIndex !== -1) {
            entries.splice(duplicateIndex, 1);
        }

        entries.unshift({
            id: `${Date.now()}-${input.id}-${input.value}`,
            inputId: input.id,
            value: input.value,
            label,
            result
        });
        entries = entries.slice(0, maximumEntries);
        saveEntries();
        render();
    }

    document.querySelectorAll('input[type="number"]').forEach((input) => {
        let timer;
        input.addEventListener("input", () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                if (pageName === "Special.html") {
                    const button = document.querySelector(`button[onclick*="${input.id === "inputNumber" ? "Convert1" : `Convert${input.id.replace("inputNumber", "")}`}"]`);
                    if (button) {
                        button.click();
                    }
                }
                recordFromInput(input);
            }, 350);
        });
    });

    render();
})();
