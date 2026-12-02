const express = require("express");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const app = express();
const port = process.env.PORT || 3000;
const accountsFile = path.join(__dirname, "data", "accounts.json");
const sessionsFile = path.join(__dirname, "data", "sessions.json");
const maximumCustomConversions = 50;
const conversionCatalog = {
    "inches-to-centimeters": "Inches to centimeters",
    "meters-to-feet": "Meters to feet",
    "inches-to-yards": "Inches to yards",
    "inches-to-feet": "Inches to feet",
    "feet-to-inches": "Feet to inches",
    "feet-to-yards": "Feet to yards",
    "inches-to-meters": "Inches to meters",
    "yards-to-centimeters": "Yards to centimeters",
    "meters-to-feet": "Meters to feet",
    "kilometers-to-miles": "Kilometers to miles",
    "miles-to-kilometers": "Miles to kilometers",
    "pounds-to-kilograms": "Pounds to kilograms",
    "kilograms-to-pounds": "Kilograms to pounds",
    "celsius-to-fahrenheit": "Celsius to Fahrenheit",
    "fahrenheit-to-celsius": "Fahrenheit to Celsius",
    "gallons-to-liters": "US gallons to liters",
    "liters-to-gallons": "Liters to US gallons",
    "mph-to-kph": "Miles per hour to kilometers per hour",
    "kph-to-mph": "Kilometers per hour to miles per hour"
};

function readSessions() {
    if (!fs.existsSync(sessionsFile)) {
        return new Map();
    }

    const storedSessions = JSON.parse(fs.readFileSync(sessionsFile, "utf8"));
    if (!Array.isArray(storedSessions)) {
        throw new Error("Stored sessions must be an array.");
    }

    const sessions = new Map();
    for (const entry of storedSessions) {
        if (!Array.isArray(entry) || entry.length !== 2) {
            throw new Error("Stored session entry is invalid.");
        }

        const [sessionId, session] = entry;
        if (
            typeof sessionId !== "string" ||
            !session ||
            typeof session.email !== "string" ||
            typeof session.firstName !== "string" ||
            !Number.isFinite(session.expiresAt)
        ) {
            throw new Error("Stored session data is invalid.");
        }

        if (session.expiresAt > Date.now()) {
            sessions.set(sessionId, session);
        }
    }

    return sessions;
}

const sessions = readSessions();

function saveSessions() {
    fs.mkdirSync(path.dirname(sessionsFile), { recursive: true });
    fs.writeFileSync(sessionsFile, JSON.stringify([...sessions]), "utf8");
}

app.use(express.json({ limit: "10kb" }));
app.use("/data", (request, response) => response.sendStatus(404));
app.use(express.static(__dirname));

function readAccounts() {
    fs.mkdirSync(path.dirname(accountsFile), { recursive: true });
    if (!fs.existsSync(accountsFile)) {
        fs.writeFileSync(accountsFile, "[]", "utf8");
    }

    const accounts = JSON.parse(fs.readFileSync(accountsFile, "utf8"));
    return Array.isArray(accounts) ? accounts : [];
}

function saveAccounts(accounts) {
    fs.writeFileSync(accountsFile, JSON.stringify(accounts, null, 2), "utf8");
}

function formatFavorites(account) {
    return (account.favorites || [])
        .filter((id) => Object.hasOwn(conversionCatalog, id))
        .map((id) => ({ id, label: conversionCatalog[id] }));
}

function formatCustomConversions(account) {
    return (Array.isArray(account.customConversions) ? account.customConversions : [])
        .filter((conversion) =>
            conversion &&
            typeof conversion.id === "string" &&
            typeof conversion.fromUnit === "string" &&
            typeof conversion.toUnit === "string" &&
            Number.isFinite(conversion.factor) &&
            conversion.factor > 0
        );
}

function hashPassword(password, salt) {
    return crypto.scryptSync(password, salt, 64).toString("base64");
}

function passwordMatches(password, account) {
    const actual = Buffer.from(hashPassword(password, account.passwordSalt), "base64");
    const expected = Buffer.from(account.passwordHash, "base64");
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function parseCookies(header = "") {
    return Object.fromEntries(
        header.split(";")
            .map((part) => part.trim().split("="))
            .filter((part) => part.length === 2)
            .map(([name, value]) => [name, decodeURIComponent(value)])
    );
}

function getSession(request) {
    const sessionId = parseCookies(request.headers.cookie).conversionSession;
    const session = sessionId ? sessions.get(sessionId) : null;
    if (session && session.expiresAt <= Date.now()) {
        sessions.delete(sessionId);
        saveSessions();
        return null;
    }
    return session;
}

function setSession(response, account) {
    const sessionId = crypto.randomBytes(32).toString("base64url");
    sessions.set(sessionId, {
        email: account.email,
        firstName: account.firstName,
        expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
    });
    saveSessions();
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    response.setHeader("Set-Cookie", `conversionSession=${sessionId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}`);
}

function requireAccount(request, response, next) {
    const sessionId = parseCookies(request.headers.cookie).conversionSession;
    const session = getSession(request);
    if (!session) {
        return response.status(401).json({ message: "Please sign in first." });
    }

    const accounts = readAccounts();
    const account = accounts.find((item) => item.email === session.email);
    if (!account) {
        sessions.delete(sessionId);
        saveSessions();
        return response.status(401).json({ message: "Please sign in again." });
    }

    request.sessionId = sessionId;
    request.accountSession = session;
    request.account = account;
    request.accounts = accounts;
    next();
}

function isValidEmail(email) {
    return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.post("/api/register", (request, response) => {
    const firstName = String(request.body.firstName || "").trim();
    const email = String(request.body.email || "").trim().toLowerCase();
    const password = String(request.body.password || "");

    if (!firstName || firstName.length > 60 || !isValidEmail(email) || !password) {
        return response.status(400).json({ message: "First name, email, and password are required." });
    }

    if (password.length < 10) {
        return response.status(400).json({ message: "Use a password with at least 10 characters." });
    }

    const accounts = readAccounts();
    if (accounts.some((account) => account.email === email)) {
        return response.status(409).json({ message: "An account with that email already exists." });
    }

    const passwordSalt = crypto.randomBytes(16).toString("base64");
    const account = {
        firstName,
        email,
        passwordSalt,
        passwordHash: hashPassword(password, passwordSalt),
        customConversions: []
    };

    accounts.push(account);
    saveAccounts(accounts);
    setSession(response, account);

    return response.status(201).json({
        message: "Your account has been created.",
        firstName: account.firstName,
        email: account.email
    });
});

app.post("/api/login", (request, response) => {
    const email = String(request.body.email || "").trim().toLowerCase();
    const password = String(request.body.password || "");
    const account = readAccounts().find((item) => item.email === email);

    if (!account || !passwordMatches(password, account)) {
        return response.status(401).json({ message: "Email or password is incorrect." });
    }

    setSession(response, account);
    return response.json({
        message: "You are signed in.",
        firstName: account.firstName,
        email: account.email
    });
});

app.get("/api/session", (request, response) => {
    const session = getSession(request);
    if (!session) {
        return response.status(401).json({ signedIn: false });
    }

    return response.json({
        signedIn: true,
        firstName: session.firstName,
        email: session.email
    });
});

app.get("/api/account", requireAccount, (request, response) => {
    return response.json({
        firstName: request.account.firstName,
        email: request.account.email,
        favorites: formatFavorites(request.account),
        customConversions: formatCustomConversions(request.account)
    });
});

app.get("/api/custom-conversions", requireAccount, (request, response) => {
    return response.json({ customConversions: formatCustomConversions(request.account) });
});

app.post("/api/custom-conversions", requireAccount, (request, response) => {
    const fromUnit = String(request.body.fromUnit || "").trim();
    const toUnit = String(request.body.toUnit || "").trim();
    const factor = request.body.factor;

    if (
        fromUnit.length < 1 ||
        fromUnit.length > 50 ||
        toUnit.length < 1 ||
        toUnit.length > 50 ||
        fromUnit.toLowerCase() === toUnit.toLowerCase()
    ) {
        return response.status(400).json({
            message: "Enter two different unit names, each no longer than 50 characters."
        });
    }
    if (typeof factor !== "number" || !Number.isFinite(factor) || factor <= 0 || factor > 1e15) {
        return response.status(400).json({
            message: "The conversion rate must be a positive number no greater than 1e15."
        });
    }

    const customConversions = formatCustomConversions(request.account);
    if (customConversions.length >= maximumCustomConversions) {
        return response.status(400).json({
            message: `You can save up to ${maximumCustomConversions} custom conversions.`
        });
    }
    if (customConversions.some((conversion) =>
        conversion.fromUnit.toLowerCase() === fromUnit.toLowerCase() &&
        conversion.toUnit.toLowerCase() === toUnit.toLowerCase()
    )) {
        return response.status(409).json({
            message: "You already have a custom conversion with those units."
        });
    }

    customConversions.unshift({
        id: crypto.randomUUID(),
        fromUnit,
        toUnit,
        factor
    });
    request.account.customConversions = customConversions;
    saveAccounts(request.accounts);
    return response.status(201).json({
        message: "Custom conversion added.",
        customConversions
    });
});

app.delete("/api/custom-conversions/:conversionId", requireAccount, (request, response) => {
    const customConversions = formatCustomConversions(request.account);
    const remainingConversions = customConversions.filter((conversion) => conversion.id !== request.params.conversionId);
    if (remainingConversions.length === customConversions.length) {
        return response.status(404).json({ message: "That custom conversion was not found." });
    }

    request.account.customConversions = remainingConversions;
    saveAccounts(request.accounts);
    return response.json({
        message: "Custom conversion removed.",
        customConversions: remainingConversions
    });
});

app.patch("/api/account/email", requireAccount, (request, response) => {
    const currentPassword = String(request.body.currentPassword || "");
    const newEmail = String(request.body.newEmail || "").trim().toLowerCase();

    if (!passwordMatches(currentPassword, request.account)) {
        return response.status(401).json({ message: "Current password is incorrect." });
    }
    if (!isValidEmail(newEmail)) {
        return response.status(400).json({ message: "Enter a valid email address." });
    }
    if (request.accounts.some((account) => account.email === newEmail && account !== request.account)) {
        return response.status(409).json({ message: "An account with that email already exists." });
    }

    const oldEmail = request.account.email;
    request.account.email = newEmail;
    request.accountSession.email = newEmail;
    saveAccounts(request.accounts);

    for (const session of sessions.values()) {
        if (session.email === oldEmail) {
            session.email = newEmail;
        }
    }
    saveSessions();

    return response.json({ message: "Email updated.", email: newEmail });
});

app.patch("/api/account/password", requireAccount, (request, response) => {
    const currentPassword = String(request.body.currentPassword || "");
    const newPassword = String(request.body.newPassword || "");

    if (!passwordMatches(currentPassword, request.account)) {
        return response.status(401).json({ message: "Current password is incorrect." });
    }
    if (newPassword.length < 10 || newPassword.length > 128) {
        return response.status(400).json({ message: "Use a password between 10 and 128 characters." });
    }

    request.account.passwordSalt = crypto.randomBytes(16).toString("base64");
    request.account.passwordHash = hashPassword(newPassword, request.account.passwordSalt);
    saveAccounts(request.accounts);

    sessions.delete(request.sessionId);
    setSession(response, request.account);
    return response.json({ message: "Password updated." });
});

app.get("/api/favorites", requireAccount, (request, response) => {
    return response.json({ favorites: formatFavorites(request.account) });
});

app.post("/api/favorites", requireAccount, (request, response) => {
    const conversionId = String(request.body.conversionId || "");
    if (!Object.hasOwn(conversionCatalog, conversionId)) {
        return response.status(400).json({ message: "Choose a valid conversion." });
    }

    const favorites = new Set(request.account.favorites || []);
    favorites.add(conversionId);
    request.account.favorites = [...favorites];
    saveAccounts(request.accounts);

    return response.status(201).json({
        message: "Favorite saved.",
        favorites: formatFavorites(request.account)
    });
});

app.delete("/api/favorites/:conversionId", requireAccount, (request, response) => {
    const conversionId = request.params.conversionId;
    if (!Object.hasOwn(conversionCatalog, conversionId)) {
        return response.status(400).json({ message: "Choose a valid conversion." });
    }

    request.account.favorites = (request.account.favorites || []).filter((id) => id !== conversionId);
    saveAccounts(request.accounts);
    return response.json({
        message: "Favorite removed.",
        favorites: formatFavorites(request.account)
    });
});

app.post("/api/logout", (request, response) => {
    const cookies = parseCookies(request.headers.cookie);
    if (cookies.conversionSession) {
        sessions.delete(cookies.conversionSession);
        saveSessions();
    }

    response.setHeader("Set-Cookie", "conversionSession=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
    return response.json({ message: "Signed out." });
});

app.listen(port, () => {
    console.log(`Conversions.com is running at http://localhost:${port}`);
});
