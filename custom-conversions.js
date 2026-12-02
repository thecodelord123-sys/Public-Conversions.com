(function () {
    if (/Accounts\.html(?:$|[?#])/i.test(window.location.pathname)) {
        return;
    }

    const style = document.createElement("style");
    style.textContent = `
        #customConversionsContainer {
            width: 100%;
            margin: 0;
            border: 0;
            padding: 0;
            background: transparent;
            box-shadow: none;
            backdrop-filter: none;
            transform: none;
        }

        #customConversionsContainer:hover {
            box-shadow: none;
            transform: none;
        }

        .custom-conversions {
            width: 100%;
            max-width: none;
            box-sizing: border-box;
            margin: 30px 0;
            border: 1px solid rgba(255, 255, 255, 0.55);
            border-radius: 16px;
            padding: 22px;
            background: rgba(255, 255, 255, 0.18);
            -webkit-backdrop-filter: blur(8px);
            backdrop-filter: blur(8px);
        }

        .custom-conversions h2 {
            margin: 0 0 6px;
            color: #17283b;
            font-size: 24px;
            text-shadow: none;
            text-decoration: none;
        }

        .custom-conversions > p {
            margin: 6px 0 12px;
            color: #34475c;
        }

        .custom-conversion-form {
            display: grid;
            gap: 16px;
        }

        .custom-conversion-fields {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
            min-width: 0;
            box-sizing: border-box;
            gap: 14px;
            margin: 0;
            border: 1px solid rgba(255, 255, 255, 0.55);
            border-radius: 14px;
            padding: 18px;
            background: rgba(255, 255, 255, 0.1);
            -webkit-backdrop-filter: blur(4px);
            backdrop-filter: blur(4px);
            box-shadow: 0 8px 20px rgba(40, 50, 70, 0.12);
            transition: none;
        }

        .custom-conversion-fields:hover {
            box-shadow: 0 8px 20px rgba(40, 50, 70, 0.12);
            transform: none;
        }

        .custom-conversion-field {
            display: grid;
            min-width: 0;
            gap: 7px;
            color: #17283b;
            font-size: 15px;
            font-weight: 700;
            overflow-wrap: anywhere;
        }

        .custom-conversions input {
            box-sizing: border-box;
            width: 100%;
            min-width: 0;
            margin: 0;
            border: 1px solid rgba(31, 46, 71, 0.35);
            border-radius: 9px;
            min-height: 42px;
            padding: 9px 12px;
            background: rgba(255, 255, 255, 0.82);
            color: #17283b;
            font: inherit;
        }

        .custom-conversion-submit,
        .custom-conversion-remove {
            justify-self: start;
            margin: 0;
            padding: 10px 16px;
            border-radius: 9px;
            border: 1px solid rgba(31, 46, 71, 0.22);
            background: rgba(72, 138, 204, 0.16);
            box-shadow: none;
            color: #17283b;
            cursor: pointer;
        }

        .custom-conversion-submit:hover,
        .custom-conversion-remove:hover {
            background: rgba(72, 138, 204, 0.28);
            box-shadow: none;
            transform: none;
        }

        .custom-conversion-submit:disabled,
        .custom-conversion-remove:disabled {
            cursor: wait;
            opacity: 0.65;
        }

        .custom-conversion-status,
        .custom-conversion-empty {
            min-height: 1.4em;
            margin: 12px 0 0;
            color: #17283b;
        }

        .custom-conversion-status[data-type="error"] {
            color: #7d1f2b;
        }

        .custom-conversion-status[data-type="success"] {
            color: #175c40;
        }

        .custom-conversion-list {
            display: grid;
            position: static;
            width: 100%;
            box-sizing: border-box;
            gap: 10px;
            margin: 14px 0 0;
            overflow: visible;
            border: 0;
            border-radius: 0;
            padding: 0;
            background: transparent;
            box-shadow: none;
            list-style: none;
        }

        .custom-conversion-card {
            display: grid;
            gap: 10px;
            float: none;
            margin: 0;
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.62);
            border-radius: 14px;
            padding: 18px;
            background: rgba(255, 255, 255, 0.18);
            -webkit-backdrop-filter: blur(8px);
            backdrop-filter: blur(8px);
            box-shadow: 0 8px 20px rgba(40, 50, 70, 0.12);
            transition: none;
        }

        .custom-conversion-card:hover {
            transform: none;
        }

        .custom-conversion-card h3 {
            margin: 0;
            color: #17283b;
        }

        .custom-conversion-equation {
            margin: 0;
            color: #536579;
        }

        .custom-conversion-calculator {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: 14px;
            margin: 0;
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.55);
            border-radius: 12px;
            padding: 16px;
            background: rgba(255, 255, 255, 0.1);
            background-clip: padding-box;
            -webkit-backdrop-filter: blur(4px);
            backdrop-filter: blur(4px);
            box-shadow: 0 8px 20px rgba(40, 50, 70, 0.12);
            transform: none;
        }

        .custom-conversion-calculator:hover {
            box-shadow: 0 8px 20px rgba(40, 50, 70, 0.12);
            transform: none;
        }

        .custom-conversion-result {
            display: flex;
            box-sizing: border-box;
            min-width: 0;
            min-height: 42px;
            align-items: center;
            border: 1px solid rgba(31, 46, 71, 0.2);
            border-radius: 9px;
            padding: 9px 12px;
            background: rgba(255, 255, 255, 0.82);
            color: #17283b;
            font-weight: 400;
            overflow-wrap: anywhere;
        }

        @media (max-width: 520px) {
            .custom-conversion-fields,
            .custom-conversion-calculator {
                grid-template-columns: minmax(0, 1fr);
            }
        }
    `;
    document.head.append(style);

    const section = document.createElement("section");
    section.className = "custom-conversions";
    section.setAttribute("aria-labelledby", "customConversionsHeading");

    const heading = document.createElement("h2");
    heading.id = "customConversionsHeading";
    heading.textContent = "Add conversion";

    const intro = document.createElement("p");
    intro.textContent = "Create a personal unit conversion. For example, 1 scoop equals 2.5 tablespoons.";

    const status = document.createElement("p");
    status.className = "custom-conversion-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    const list = document.createElement("ul");
    list.className = "custom-conversion-list";
    list.setAttribute("aria-label", "Your custom conversions");

    const empty = document.createElement("p");
    empty.className = "custom-conversion-empty";
    empty.textContent = "Your saved custom conversions will appear here.";

    section.append(heading, intro, status, list, empty);
    const container = document.getElementById("customConversionsContainer");
    const anchor = container || document.querySelector(".site-search") || document.querySelector("h1");
    if (anchor) {
        if (container) {
            container.append(section);
        } else {
            anchor.insertAdjacentElement("afterend", section);
        }
    } else {
        document.body.prepend(section);
    }

    function setStatus(message, type) {
        status.textContent = message;
        status.dataset.type = type;
    }

    async function request(url, options) {
        const response = await fetch(url, {
            credentials: "same-origin",
            ...options
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(result.message || `Request failed (HTTP ${response.status}).`);
        }
        return result;
    }

    function renderConversions(conversions) {
        list.replaceChildren();
        empty.hidden = conversions.length > 0;

        for (const conversion of conversions) {
            const item = document.createElement("li");
            item.className = "custom-conversion-card";

            const title = document.createElement("h3");
            title.textContent = `${conversion.fromUnit} to ${conversion.toUnit}`;

            const factor = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 12 }).format(conversion.factor);
            const equation = document.createElement("p");
            equation.className = "custom-conversion-equation";
            equation.textContent = `1 ${conversion.fromUnit} = ${factor} ${conversion.toUnit}`;

            const calculator = document.createElement("div");
            calculator.className = "custom-conversion-calculator";

            const inputLabel = document.createElement("label");
            inputLabel.className = "custom-conversion-field";
            inputLabel.textContent = `Value in ${conversion.fromUnit}`;

            const input = document.createElement("input");
            input.type = "number";
            input.step = "any";
            input.inputMode = "decimal";
            input.autocomplete = "off";
            input.setAttribute("aria-label", `Value in ${conversion.fromUnit}`);

            const outputLabel = document.createElement("label");
            outputLabel.className = "custom-conversion-field";
            outputLabel.textContent = `Result in ${conversion.toUnit}`;

            const output = document.createElement("output");
            output.className = "custom-conversion-result";
            output.setAttribute("aria-live", "polite");
            output.textContent = "Enter a value";
            outputLabel.append(output);
            inputLabel.append(input);
            calculator.append(inputLabel, outputLabel);

            input.addEventListener("input", () => {
                if (!input.value) {
                    output.textContent = "Enter a value";
                    return;
                }

                const converted = Number(input.value) * conversion.factor;
                output.textContent = Number.isFinite(converted)
                    ? `${new Intl.NumberFormat(undefined, { maximumSignificantDigits: 12 }).format(converted)} ${conversion.toUnit}`
                    : "Result is outside the supported numeric range.";
            });

            const remove = document.createElement("button");
            remove.className = "custom-conversion-remove";
            remove.type = "button";
            remove.textContent = "Remove conversion";
            remove.addEventListener("click", async () => {
                remove.disabled = true;
                setStatus("", "");
                try {
                    const result = await request(`/api/custom-conversions/${encodeURIComponent(conversion.id)}`, {
                        method: "DELETE"
                    });
                    renderConversions(result.customConversions);
                    setStatus(result.message, "success");
                } catch (error) {
                    setStatus(error.message, "error");
                } finally {
                    remove.disabled = false;
                }
            });

            item.append(title, equation, calculator, remove);
            list.append(item);
        }
    }

    function makeField(id, labelText, placeholder, type) {
        const label = document.createElement("label");
        label.className = "custom-conversion-field";
        label.htmlFor = id;
        label.append(document.createTextNode(labelText));

        const input = document.createElement("input");
        input.id = id;
        input.name = id;
        input.type = type;
        input.required = true;
        input.placeholder = placeholder;
        if (type === "text") {
            input.maxLength = 50;
        } else {
            input.max = "1000000000000000";
            input.step = "any";
            input.inputMode = "decimal";
        }
        label.append(input);
        return { label, input };
    }

    function showSignInPrompt() {
        const link = document.createElement("a");
        link.href = "Accounts.html";
        link.textContent = "Sign in to create and save personal conversions.";
        section.insertBefore(link, status);
        empty.hidden = true;
    }

    async function initialize() {
        const sessionResponse = await fetch("/api/session", { credentials: "same-origin" });
        if (sessionResponse.status === 401) {
            showSignInPrompt();
            return;
        }
        if (!sessionResponse.ok) {
            throw new Error(`Could not check your sign-in status (HTTP ${sessionResponse.status}).`);
        }

        const session = await sessionResponse.json();
        if (!session.signedIn) {
            showSignInPrompt();
            return;
        }

        const form = document.createElement("form");
        form.className = "custom-conversion-form";

        const fields = document.createElement("div");
        fields.className = "custom-conversion-fields";
        const fromField = makeField("customFromUnit", "From unit", "e.g. scoop", "text");
        const toField = makeField("customToUnit", "To unit", "e.g. tablespoons", "text");
        const factorField = makeField("customConversionFactor", "For 1 from unit, equals", "e.g. 2.5", "number");
        fields.append(fromField.label, toField.label, factorField.label);

        const submit = document.createElement("button");
        submit.className = "custom-conversion-submit";
        submit.type = "submit";
        submit.textContent = "Add conversion";
        form.append(fields, submit);
        section.insertBefore(form, status);

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            submit.disabled = true;
            setStatus("", "");

            try {
                const result = await request("/api/custom-conversions", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        fromUnit: fromField.input.value.trim(),
                        toUnit: toField.input.value.trim(),
                        factor: Number(factorField.input.value)
                    })
                });
                if (!Array.isArray(result.customConversions)) {
                    throw new Error("The server response did not include your saved conversions.");
                }

                form.reset();
                renderConversions(result.customConversions);
                setStatus(result.message, "success");
            } catch (error) {
                setStatus(error.message || "Could not save your conversion.", "error");
            } finally {
                submit.disabled = false;
            }
        });

        const result = await request("/api/custom-conversions");
        if (!Array.isArray(result.customConversions)) {
            throw new Error("The server response did not include your saved conversions.");
        }
        renderConversions(result.customConversions);
    }

    initialize().catch((error) => {
        setStatus(error.message || "Could not load custom conversions.", "error");
    });
})();
