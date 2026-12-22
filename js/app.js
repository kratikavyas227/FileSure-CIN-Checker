
const input = document.getElementById("identifiers");
const inputCount = document.getElementById("inputCount");
const clearBtn = document.getElementById("clearBtn");
const checkBtn = document.getElementById("checkBtn");
const sampleBtn = document.getElementById("sampleBtn");
const message = document.getElementById("message");
const resultsSection = document.getElementById("resultsSection");
const resultSummary = document.getElementById("resultSummary");
const resultsBody = document.getElementById("resultsBody");
const exportBtn = document.getElementById("exportBtn");

let latestResults = [];

const states = {
    AN: "Andaman and Nicobar Islands",
    AP: "Andhra Pradesh",
    AR: "Arunachal Pradesh",
    AS: "Assam",
    BR: "Bihar",
    CH: "Chandigarh",
    CG: "Chhattisgarh",
    DD: "Dadra and Nagar Haveli and Daman and Diu",
    DL: "Delhi",
    DN: "Dadra and Nagar Haveli and Daman and Diu",
    GA: "Goa",
    GJ: "Gujarat",
    HR: "Haryana",
    HP: "Himachal Pradesh",
    JK: "Jammu and Kashmir",
    JH: "Jharkhand",
    KA: "Karnataka",
    KL: "Kerala",
    LD: "Lakshadweep",
    MP: "Madhya Pradesh",
    MH: "Maharashtra",
    MN: "Manipur",
    ML: "Meghalaya",
    MZ: "Mizoram",
    NL: "Nagaland",
    OD: "Odisha",
    OR: "Odisha (legacy code)",
    PB: "Punjab",
    PY: "Puducherry",
    RJ: "Rajasthan",
    SK: "Sikkim",
    TN: "Tamil Nadu",
    TS: "Telangana",
    TR: "Tripura",
    UP: "Uttar Pradesh",
    UK: "Uttarakhand",
    UA: "Uttarakhand (legacy code)",
    WB: "West Bengal"
};

const companyTypes = {
    PLC: "Public limited company",
    PTC: "Private limited company",
    OPC: "One Person Company",
    GOI: "Government of India company",
    SGC: "State Government company",
    NPL: "Not-for-profit company",
    FLC: "Foreign company",
    FTC: "Foreign subsidiary company",
    ULL: "Unlimited liability company",
    ULT: "Unlimited company",
    GAP: "Guarantee company",
    GAT: "Guarantee company"
};

function updateCount() {
    const lines = input.value
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

    inputCount.textContent = lines.length + " identifiers";
}

function createResult(value, validation, entity, listing, state, year, companyType, errors = [], warnings = []) {
    return {
        identifier: value,
        validation,
        entity,
        listing,
        state,
        year,
        companyType,
        errors,
        warnings
    };
}

function analyzeIdentifier(rawValue) {
    const value = rawValue.trim().toUpperCase();

    const errors = [];
    const warnings = [];

    if (!value) {
        return null;
    }

    // LLPIN format: 3 letters, hyphen, 4 digits
    if (value.includes("-")) {
        if (/^[A-Z]{3}-\d{4}$/.test(value)) {
            return createResult(
                value,
                "Valid format",
                "LLP",
                "—",
                "—",
                "—",
                "Limited Liability Partnership",
                [],
                ["Format only. LLP registration not verified."]
            );
        }

        return createResult(
            value,
            "Invalid",
            "Unknown",
            "—",
            "—",
            "—",
            "—",
            ["Invalid LLPIN format. Expected 3 letters, a hyphen, and 4 digits (example: AAA-1234)."]
        );
    }

    // CIN must contain exactly 21 characters
    if (value.length !== 21) {
        return createResult(
            value,
            "Invalid",
            "Unknown",
            "—",
            "—",
            "—",
            "—",
            [`Invalid CIN/LLPIN format. Expected a 21-character CIN or an LLPIN such as AAA-1234. Received ${value.length} characters.`]
        );
    }

    // CIN structure
    const cinPattern = /^([LU])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/;
    const match = value.match(cinPattern);

    if (!match) {
        return createResult(
            value,
            "Invalid",
            "Unknown",
            "—",
            "—",
            "—",
            "—",
            ["Invalid CIN structure. Expected L/U + 5 digits + 2 state letters + 4 year digits + 3 company-type letters + 6 digits."]
        );
    }

    const prefix = match[1];
    const stateCode = match[3];
    const year = Number(match[4]);
    const typeCode = match[5];
    const industryCode = match[2];

    const stateName = states[stateCode] || "Unknown state code";
    const companyType = companyTypes[typeCode] || "Unknown company type";

    if (!states[stateCode]) {
        errors.push("Unrecognized state code: " + stateCode + ".");
    }

    const currentYear = new Date().getFullYear();

    if (year < 1850 || year > currentYear) {
        errors.push("Invalid incorporation year: " + year + ".");
    }

    if (!companyTypes[typeCode]) {
        warnings.push("Unrecognized company type code: " + typeCode + ".");
    }

    if (industryCode === "00000") {
        warnings.push("Industry/activity code is 00000. Please verify this identifier.");
    }

    warnings.push(
        "Format only. MCA registration and listing status not independently verified."
    );

    return createResult(
        value,
        errors.length === 0 ? "Valid format" : "Invalid",
        "Company",
        prefix === "L" ? "Listed" : "Unlisted",
        stateName,
        year,
        companyType,
        errors,
        warnings
    );
}

function showMessage(text, type = "info") {
    message.textContent = text;
    message.className = "message " + type;
}

function showResults(results) {
    latestResults = results;
    resultsBody.innerHTML = "";

    let validCount = 0;
    let invalidCount = 0;

    results.forEach(result => {
        if (result.validation === "Valid format") {
            validCount++;
        } else {
            invalidCount++;
        }

        const row = document.createElement("tr");

        const values = [
            result.identifier,
            result.validation,
            result.entity,
            result.listing,
            result.state,
            result.year,
            result.companyType
        ];

        values.forEach((value, index) => {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (index === 0) {
                cell.classList.add("identifier-cell");
            }

            if (index === 1) {
                cell.classList.add(
                    result.validation === "Valid format"
                        ? "valid-badge"
                        : "invalid-badge"
                );
            }

            row.appendChild(cell);
        });

        resultsBody.appendChild(row);

        const details = [];

        result.errors.forEach(error => {
            details.push(error);
        });

        result.warnings.forEach(warning => {
            details.push(warning);
        });

        if (details.length > 0) {
            const detailRow = document.createElement("tr");
            detailRow.className = "details-row";

            const detailCell = document.createElement("td");
            detailCell.colSpan = 7;
            detailCell.textContent = details.join(" | ");

            detailRow.appendChild(detailCell);
            resultsBody.appendChild(detailRow);
        }
    });

    resultSummary.textContent =
        results.length + " checked · " +
        validCount + " valid formats · " +
        invalidCount + " invalid formats";

    resultsSection.style.display = "block";

    showMessage(
        "Analysis complete. Format validation does not establish official registration.",
        "success"
    );
}

function checkIdentifiers() {
    const values = input.value
        .split(/\r?\n/)
        .map(value => value.trim())
        .filter(value => value.length > 0);

    if (values.length === 0) {
        resultsSection.style.display = "none";
        latestResults = [];
        showMessage("Please enter at least one CIN or LLPIN.", "error");
        return;
    }

    const seen = new Set();

    const results = values.map(rawValue => {
        const value = rawValue.toUpperCase();
        const result = analyzeIdentifier(rawValue);

        if (seen.has(value)) {
            result.validation = "Invalid";
            result.errors.push("Duplicate identifier in this input list.");
        }

        seen.add(value);
        return result;
    });

    showResults(results);
}

function clearAll() {
    input.value = "";
    latestResults = [];
    resultsBody.innerHTML = "";
    resultSummary.textContent = "";
    resultsSection.style.display = "none";
    showMessage("Input cleared.", "info");
    updateCount();
}

function loadSamples() {
    input.value = [
        "L17110MH1973PLC019786",
        "U72900KA2020PTC134567",
        "AAA-1234",
        "INVALID123",
        "U12345XX2020PTC123456",
        "L17110MH1973PLC019786"
    ].join("\n");

    updateCount();
    showMessage("Sample identifiers loaded. Click Check identifiers.", "info");
}

function downloadCSV() {
    if (latestResults.length === 0) {
        showMessage("Please check identifiers before exporting.", "error");
        return;
    }

    const headers = [
        "IDENTIFIER",
        "VALIDATION",
        "ENTITY",
        "LISTING",
        "STATE",
        "YEAR",
        "COMPANY TYPE",
        "ERRORS",
        "WARNINGS"
    ];

    function escapeCSV(value) {
        return '"' + String(value ?? "").replace(/"/g, '""') + '"';
    }

    const rows = latestResults.map(result => [
        result.identifier,
        result.validation,
        result.entity,
        result.listing,
        result.state,
        result.year,
        result.companyType,
        result.errors.join("; "),
        result.warnings.join("; ")
    ]);

    const csv = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "filesure-cin-results.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

input.addEventListener("input", updateCount);
checkBtn.addEventListener("click", checkIdentifiers);
clearBtn.addEventListener("click", clearAll);
sampleBtn.addEventListener("click", loadSamples);
exportBtn.addEventListener("click", downloadCSV);

updateCount();
