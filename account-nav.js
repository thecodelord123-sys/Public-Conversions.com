(async function updateAccountNavigation() {
    const accountLink = document.getElementById("accountNavLink");
    if (!accountLink) {
        return;
    }

    try {
        const response = await fetch("/api/session", { credentials: "same-origin" });
        if (response.status === 401) {
            return;
        }
        if (!response.ok) {
            throw new Error(`Could not restore the account navigation (HTTP ${response.status}).`);
        }

        const session = await response.json();
        if (session.signedIn && typeof session.firstName === "string" && session.firstName) {
            accountLink.textContent = session.firstName;
        }
    } catch (error) {
        console.error("Could not restore the account navigation.", error);
    }
})();

if (!/Accounts\.html(?:$|[?#])/i.test(window.location.pathname)) {
    const searchStyle = document.createElement("style");
    searchStyle.textContent = `
        .site-search {
            position: relative;
            z-index: 900;
            max-width: 100%;
            margin: 18px 0 28px;
            border: 3px solid rgb(227, 224, 224);
            border-radius: 360px;
            transition: border-color rgb(22, 173, 255) 0.2s ease-in-out;
            padding: 0;
            background: transparent;
            box-shadow: none;
            backdrop-filter: none;
        }

        .site-search-form {
            display: flex;
            align-items: center;
            gap: 8px;
            position: relative;
        }

        .site-search-input {
            width: 100%;
            box-sizing: border-box;
            margin: 0;
            padding: 12px 48px 12px 16px;
            border: 1px solid rgba(31, 46, 71, 0.35);
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.78);
            box-shadow: 0 8px 20px rgba(40, 50, 70, 0.12);
            color: #17283b;
            font: inherit;
        }

        .site-search-submit {
            position: absolute;
            right: 8px;
            display: grid;
            width: 34px;
            height: 34px;
            margin: 0;
            border: 0;
            border-radius: 50%;
            padding: 8px;
            place-items: center;
            background: rgba(22, 173, 255, 0.12);
            color: #167fc1;
            cursor: pointer;
        }

        .site-search-submit:hover,
        .site-search-submit:focus-visible {
            background: rgba(22, 173, 255, 0.22);
            outline: 2px solid rgba(22, 173, 255, 0.55);
            outline-offset: 1px;
        }

        .site-search-submit svg {
            width: 16px;
            height: 16px;
            fill: none;
            stroke: currentColor;
            stroke-width: 2;
            stroke-linecap: round;
        }

        .site-search-results {
            position: absolute;
            top: calc(100% + 6px);
            left: 0;
            right: 0;
            display: none;
            max-height: 320px;
            overflow-y: auto;
            margin: 0;
            border: 1px solid rgba(255, 255, 255, 0.55);
            border-radius: 14px;
            padding: 6px;
            background: rgba(242, 246, 250, 0.97);
            box-shadow: 0 12px 28px rgba(40, 50, 70, 0.22);
        }

        .site-search-results[aria-expanded="true"] {
            display: block;
        }

        .site-search-result,
        .site-search-empty {
            display: block;
            box-sizing: border-box;
            width: 100%;
            margin: 0;
            border: 0;
            border-radius: 9px;
            padding: 11px 12px;
            background: transparent;
            box-shadow: none;
            color: #17283b;
            text-align: left;
        }

        .site-search-result {
            cursor: pointer;
        }

        .site-search-result:hover,
        .site-search-result:focus {
            background: rgba(72, 138, 204, 0.18);
            outline: none;
        }

        .site-search-empty {
            color: #536579;
        }

        @media (max-width: 480px) {
            .site-search {
                margin: 14px 0 20px;
            }
        }
    `;
    document.head.append(searchStyle);

    const conversions = [
        { label: "Inches to centimeters", page: "Conversions.html", target: "inputNumber", keywords: "length distance cm inch" },
        { label: "Inches to yards", page: "Conversions.html", target: "inputNumber2", keywords: "length distance yard" },
        { label: "Inches to feet", page: "Conversions.html", target: "inputNumber3", keywords: "length distance foot" },
        { label: "Feet to inches", page: "Conversions.html", target: "inputNumber4", keywords: "length distance inch" },
        { label: "Yards to feet", page: "Conversions.html", target: "inputNumber5", keywords: "length distance yard foot" },
        { label: "Kilometers to miles", page: "Conversions.html", target: "inputNumber6", keywords: "distance length km mi" },
        { label: "Miles to kilometers", page: "Conversions.html", target: "inputNumber7", keywords: "distance length mi km" },
        { label: "Pounds to kilograms", page: "Conversions.html", target: "inputNumber8", keywords: "weight mass lb kg" },
        { label: "Kilograms to pounds", page: "Conversions.html", target: "inputNumber9", keywords: "weight mass kg lb" },
        { label: "Celsius to Fahrenheit", page: "Conversions.html", target: "inputNumber10", keywords: "temperature celsius fahrenheit degrees" },
        { label: "Fahrenheit to Celsius", page: "Conversions.html", target: "inputNumber11", keywords: "temperature fahrenheit celsius degrees" },
        { label: "US gallons to liters", page: "Conversions.html", target: "inputNumber12", keywords: "volume liquid gallon liter" },
        { label: "Liters to US gallons", page: "Conversions.html", target: "inputNumber13", keywords: "volume liquid liter gallon" },
        { label: "Miles per hour to kilometers per hour", page: "Conversions.html", target: "inputNumber14", keywords: "speed mph kmh" },
        { label: "Kilometers per hour to miles per hour", page: "Conversions.html", target: "inputNumber15", keywords: "speed kmh mph" },
        { label: "Feet to yards", page: "Special.html", target: "inputNumber", keywords: "length distance feet yards" },
        { label: "Inches to meters", page: "Special.html", target: "inputNumber2", keywords: "length distance inches meters" },
        { label: "Yards to centimeters", page: "Special.html", target: "inputNumber3", keywords: "length distance yards centimeters" },
        { label: "Meters to feet", page: "Special.html", target: "inputNumber4", keywords: "length distance meters feet" }
    ];

    const heading = document.querySelector("h1");
    if (!heading) {
        // No page header means the search cannot be placed consistently.
    } else {
        const search = document.createElement("section");
        search.className = "site-search";
        search.setAttribute("aria-label", "Search conversions");

        const form = document.createElement("form");
        form.className = "site-search-form";
        form.setAttribute("role", "search");

        const input = document.createElement("input");
        input.className = "site-search-input";
        input.type = "search";
        input.placeholder = "Search conversions...";
        input.setAttribute("aria-label", "Search conversions");
        input.setAttribute("aria-controls", "siteSearchResults");
        input.setAttribute("aria-expanded", "false");
        input.autocomplete = "off";

        const submit = document.createElement("button");
        submit.className = "site-search-submit";
        submit.type = "submit";
        submit.setAttribute("aria-label", "Search");
        submit.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="6"></circle>
                <path d="M16 16l4 4"></path>
            </svg>
        `;

        const results = document.createElement("div");
        results.className = "site-search-results";
        results.id = "siteSearchResults";
        results.setAttribute("role", "listbox");
        results.setAttribute("aria-expanded", "false");

        form.append(input, submit);
        search.append(form, results);
        heading.insertAdjacentElement("afterend", search);

        let matches = [];

        function openResult(conversion) {
            if (conversion.page === document.location.pathname.split("/").pop()) {
                const target = document.getElementById(conversion.target);
                if (target) {
                    target.scrollIntoView({ behavior: "smooth", block: "center" });
                    target.focus({ preventScroll: true });
                }
            } else {
                document.location.href = `${conversion.page}#${conversion.target}`;
            }
        }

        function renderResults() {
            const query = input.value.trim().toLowerCase();
            results.replaceChildren();

            if (!query) {
                results.setAttribute("aria-expanded", "false");
                input.setAttribute("aria-expanded", "false");
                matches = [];
                return;
            }

            matches = conversions
                .filter((conversion) => `${conversion.label} ${conversion.keywords}`.toLowerCase().includes(query))
                .slice(0, 8);

            if (matches.length === 0) {
                const empty = document.createElement("div");
                empty.className = "site-search-empty";
                empty.textContent = "No matching conversions";
                results.append(empty);
            } else {
                matches.forEach((conversion) => {
                    const result = document.createElement("button");
                    result.type = "button";
                    result.className = "site-search-result";
                    result.setAttribute("role", "option");
                    result.textContent = conversion.label;
                    result.addEventListener("mousedown", (event) => event.preventDefault());
                    result.addEventListener("click", () => openResult(conversion));
                    results.append(result);
                });
            }

            results.setAttribute("aria-expanded", "true");
            input.setAttribute("aria-expanded", "true");
        }

        input.addEventListener("input", renderResults);
        input.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                input.value = "";
                renderResults();
            }
        });
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (matches[0]) {
                openResult(matches[0]);
            }
        });
        document.addEventListener("click", (event) => {
            if (!search.contains(event.target)) {
                input.value = "";
                renderResults();
            }
        });

        const targetId = window.location.hash.slice(1);
        if (targetId) {
            requestAnimationFrame(() => {
                const target = document.getElementById(targetId);
                if (target) {
                    target.scrollIntoView({ behavior: "smooth", block: "center" });
                    target.focus({ preventScroll: true });
                }
            });
        }
    }
}
