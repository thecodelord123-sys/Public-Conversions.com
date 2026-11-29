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
