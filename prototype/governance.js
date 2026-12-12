
// =========================================
// ACCESSGUARD - STEP 7
// RISK MANAGEMENT AND AUDIT TRAIL
// =========================================


// =========================================
// 1. RISK MANAGEMENT HELPERS
// =========================================

function getRisk(riskId) {
    return risks.find(risk => risk.id === riskId);
}


function getRecommendedAction(risk) {

    if (risk.id === "RISK001") {
        return "Revoke the unnecessary direct SELECT " +
               "permission on AnalyticsDB.sales_reports.";
    }

    if (risk.id === "RISK002") {
        return "Disable the dormant service account " +
               "while preserving its historical records.";
    }

    if (risk.id === "RISK003") {
        return "Disable the shared account and recommend " +
               "individual accounts for authorised employees.";
    }

    return "Conduct a manual access review.";
}


function updateRiskStatistics() {

    document.getElementById(
        "open-risk-count"
    ).textContent = risks.filter(
        risk => risk.status === "Open"
    ).length;

    document.getElementById(
        "high-risk-count"
    ).textContent = risks.filter(
        risk =>
            risk.status === "Open" &&
            risk.severity === "High"
    ).length;

    document.getElementById(
        "resolved-risk-count"
    ).textContent = risks.filter(
        risk => risk.status === "Resolved"
    ).length;

}


// =========================================
// 2. DISPLAY THE RISK REGISTER
// =========================================

function renderRiskCentre() {

    const container =
        document.getElementById("risk-list");

    const filter =
        document.getElementById("risk-filter").value;

    container.replaceChildren();

    updateRiskStatistics();


    const visibleRisks = risks.filter(risk =>

        filter === "All" ||
        risk.status === filter

    );


    if (visibleRisks.length === 0) {

        container.appendChild(
            createElement(
                "p",
                "empty-state",
                "No risks match the selected filter."
            )
        );

        return;
    }


    visibleRisks.forEach(risk => {

        let className = "risk-card";

        if (risk.status === "Resolved") {

            className += " resolved-risk";

        } else if (risk.severity === "High") {

            className += " high-risk";

        }


        const card = createElement("div", className);

        const heading = createElement(
            "div",
            "workflow-card-heading"
        );

        const headingText = createElement("div");

        headingText.append(

            createElement("h3", "", risk.title),

            createElement(
                "p",
                "muted",
                risk.id
            )

        );


        const badges = createElement(
            "div",
            "risk-badges"
        );

        badges.append(

            createElement(
                "span",
                "badge " +
                (risk.severity === "High" ? "high" : "medium"),
                risk.severity
            ),

            createElement(
                "span",
                "badge " +
                (risk.status === "Resolved"
                    ? "verified"
                    : "medium"),
                risk.status
            )

        );

        heading.append(headingText, badges);


        const details = createElement(
            "div",
            "request-details"
        );

        details.append(

            workflowDetail(
                "Affected account",
                workflowEmployeeName(risk.employeeId)
            ),

            workflowDetail(
                "Affected database",
                risk.database
                    ? workflowDatabaseName(risk.database)
                    : "Account-wide"
            )

        );


        card.append(

            heading,

            details,

            createElement(
                "p",
                "risk-description",
                risk.description
            )

        );


        if (risk.status === "Resolved") {

            card.appendChild(

                createElement(
                    "div",
                    "resolution-note",
                    "Resolved by: " +
                    risk.resolvedBy +
                    "\n" +
                    workflowDate(risk.resolvedAt)
                )

            );

        }


        const investigateButton = createElement(
            "button",
            "trace-button",
            risk.status === "Resolved"
                ? "View Resolution"
                : "Investigate Risk"
        );

        investigateButton.addEventListener(
            "click",
            () => investigateRisk(risk.id)
        );

        card.appendChild(investigateButton);

        container.appendChild(card);

    });

}


// =========================================
// 3. INVESTIGATE A RISK
// =========================================

function investigateRisk(riskId) {

    const risk = getRisk(riskId);

    if (!risk) {
        return;
    }

    const employee = getEmployee(risk.employeeId);

    if (!employee) {
        return;
    }


    const panel =
        document.getElementById("risk-investigation");

    const content =
        document.getElementById("investigation-content");

    content.replaceChildren();


    content.append(

        createElement("h2", "", risk.title),

        createElement(
            "p",
            "risk-description",
            risk.description
        )

    );


    const details = createElement(
        "div",
        "request-details"
    );

    details.append(

        workflowDetail(
            "Account",
            employee.name
        ),

        workflowDetail(
            "Account type",
            employee.type
        ),

        workflowDetail(
            "Account status",
            employee.disabled ? "Disabled" : "Active"
        ),

        workflowDetail(
            "Department",
            employee.department
        )

    );

    content.appendChild(details);


    // Show the current effective permissions.

    const permissionSection = createElement(
        "div",
        "investigation-section"
    );

    permissionSection.appendChild(
        createElement(
            "h3",
            "",
            "Current Effective Permissions"
        )
    );


    let permissions =
        getEffectivePermissions(employee.id);


    if (risk.database) {

        permissions = permissions.filter(
            permission =>
                permission.database === risk.database
        );

    }


    if (permissions.length === 0) {

        permissionSection.appendChild(

            createElement(
                "p",
                "empty-state",
                employee.disabled
                    ? "Account disabled. No effective access."
                    : "No known permissions in this scope."
            )

        );

    }


    permissions.forEach(permission => {

        const row = createElement(
            "div",
            "permission-detail-row"
        );

        row.appendChild(

            createElement(
                "strong",
                "",
                workflowDatabaseName(permission.database) +
                "." + permission.object +
                " — " + permission.action
            )

        );


        permission.sources.forEach(source => {

            row.appendChild(

                createElement(
                    "p",
                    "permission-source-path",
                    source.type + ": " +
                    source.path.join(" → ")
                )

            );

        });


        permissionSection.appendChild(row);

    });


    content.appendChild(permissionSection);


    // Show uncertainty when inventory is incomplete.

    const incompleteCoverage = risk.database
        ? getDatabase(risk.database)?.coverage !== "Verified"
        : databases.some(db => db.coverage !== "Verified");


    if (incompleteCoverage) {

        content.appendChild(

            createElement(
                "div",
                "coverage-warning",
                "Some permissions may be unknown because " +
                "database inventory coverage is incomplete."
            )

        );

    }


    // Previously resolved risks are read-only.

    if (risk.status === "Resolved") {

        content.appendChild(

            createElement(
                "div",
                "resolution-note",
                "Resolution: " + risk.resolution +
                "\nResolved by: " + risk.resolvedBy +
                "\nDate: " + workflowDate(risk.resolvedAt)
            )

        );

    } else {

        const recommendation = createElement(
            "div",
            "remediation-box"
        );

        recommendation.append(

            createElement(
                "strong",
                "",
                "Recommended Remediation"
            ),

            createElement(
                "p",
                "",
                getRecommendedAction(risk)
            )

        );

        content.appendChild(recommendation);


        const noteGroup = createElement(
            "div",
            "form-group"
        );

        const label = createElement(
            "label",
            "",
            "Resolution justification"
        );

        label.htmlFor = "resolution-justification";

        const note = document.createElement("textarea");

        note.id = "resolution-justification";
        note.rows = 4;
        note.maxLength = 500;
        note.placeholder =
            "Explain why this security action is necessary...";

        noteGroup.append(label, note);

        content.appendChild(noteGroup);


        const actionArea = createElement(
            "div",
            "decision-actions"
        );

        const actionButton = createElement(
            "button",
            "reject-button",
            risk.id === "RISK001"
                ? "Revoke Direct Permission"
                : "Disable Account"
        );


        actionButton.addEventListener("click", () => {

            const justification = note.value.trim();

            if (justification.length < 10) {

                showToast(
                    "Enter a justification of at least " +
                    "10 characters.",
                    "warning"
                );

                note.focus();

                return;
            }


            const confirmed = window.confirm(

                "Apply the simulated security action to " +
                employee.name + "?"

            );

            if (!confirmed) {
                return;
            }


            resolveRisk(risk.id, justification);

        });


        actionArea.appendChild(actionButton);

        content.appendChild(actionArea);

    }


    panel.hidden = false;

    panel.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}


// =========================================
// 4. RESOLVE A RISK AND MODIFY ACCESS
// =========================================

function resolveRisk(riskId, justification) {

    const risk = getRisk(riskId);

    if (
        !risk ||
        risk.status !== "Open" ||
        justification.trim().length < 10
    ) {
        return;
    }


    const employee = getEmployee(risk.employeeId);

    if (!employee) {
        return;
    }


    const beforeCount =
        getEffectivePermissions(employee.id).length;

    let resolution = "";

    let resolved = false;

    const actor = "Meera";

    const now = Date.now();


    // A. Revoke Aisha's unnecessary direct permission.

    if (risk.id === "RISK001") {

        const previousLength =
            employee.directPermissions.length;


        employee.directPermissions =
            employee.directPermissions.filter(permission =>

                !(
                    permission.database === "DB003" &&
                    permission.object === "sales_reports" &&
                    permission.action === "SELECT"
                )

            );


        const removedCount =
            previousLength -
            employee.directPermissions.length;


        // Recalculate access after revocation.

        const stillHasAccess =
            getEffectivePermissions(employee.id)
                .some(permission =>

                    permission.database === "DB003" &&
                    permission.object === "sales_reports" &&
                    permission.action === "SELECT"

                );


        if (removedCount > 0) {

            recordWorkflowEvent(
                "Permission revoked",
                actor,
                {
                    employeeId: employee.id,
                    database: "DB003",
                    object: "sales_reports",
                    action: "SELECT",
                    riskId: risk.id,
                    reason: justification,
                    remainingAccess: stillHasAccess
                },
                now
            );

        }


        if (stillHasAccess) {

            resolution =
                "The direct permission was reviewed, but " +
                "another permission source still grants access. " +
                "Further investigation is required.";

            resolved = false;

        } else {

            resolution =
                "No known SELECT access to AnalyticsDB.sales_reports " +
                "remains after the direct grant was reviewed.";

            resolved = true;

        }

    }


    // B. Disable dormant or shared accounts.

    else if (

        risk.id === "RISK002" ||
        risk.id === "RISK003"

    ) {

        employee.disabled = true;


        recordWorkflowEvent(
            "Account disabled",
            actor,
            {
                employeeId: employee.id,
                riskId: risk.id,
                reason: justification,
                action: "DISABLE ACCOUNT"
            },
            now
        );


        resolution =
            "The account was disabled. Existing role " +
            "assignments are retained for accountability, " +
            "but effective access is unavailable.";


        if (risk.id === "RISK003") {

            resolution +=
                " Individual employee accounts are recommended.";

        }


        resolved =
            getEffectivePermissions(employee.id).length === 0;

    } else {

        showToast(
            "This risk requires manual review.",
            "warning"
        );

        return;
    }


    const afterCount =
        getEffectivePermissions(employee.id).length;


    // C. Record the result.

    risk.lastReview = resolution;

    if (resolved) {

        risk.status = "Resolved";

        risk.resolvedBy = actor;

        risk.resolvedAt = now;

        risk.resolution =
            resolution +
            "\nJustification: " +
            justification;


        recordWorkflowEvent(
            "Risk resolved",
            actor,
            {
                employeeId: employee.id,
                database: risk.database || null,
                riskId: risk.id,
                reason: justification,
                resolution: resolution,
                beforeCount: beforeCount,
                afterCount: afterCount
            },
            now
        );


        showToast("Risk resolved successfully.");

    } else {

        recordWorkflowEvent(
            "Risk review incomplete",
            actor,
            {
                employeeId: employee.id,
                database: risk.database || null,
                riskId: risk.id,
                reason: justification,
                resolution: resolution
            },
            now
        );


        showToast(
            "Further investigation is required. " +
            "The risk remains open.",
            "warning"
        );

    }


    // D. Save all governance changes.

    saveWorkflowState();


    // E. Update connected application modules.

    renderRiskCentre();

    renderExplorer();

    renderTemporaryAccess();

    refreshWorkflowDashboard();

    refreshDashboardRisks();

    renderAuditTrail();


    document.getElementById(
        "risk-investigation"
    ).hidden = true;

}


// =========================================
// 5. UPDATE DASHBOARD SECURITY ALERTS
// =========================================

function refreshDashboardRisks() {

    const panel = document.querySelector(
        "#dashboard .dashboard-grid .panel"
    );

    if (!panel) {
        return;
    }


    // Remove the original static security alerts.

    panel.querySelectorAll(
        ".alert-row, .dashboard-risk-empty"
    ).forEach(row => row.remove());


    const button = panel.querySelector(
        '[data-page="risks"]'
    );

    const openRisks = risks.filter(
        risk => risk.status === "Open"
    );


    if (openRisks.length === 0) {

        const message = createElement(
            "p",
            "empty-state dashboard-risk-empty",
            "No open risks in the sample risk register."
        );

        panel.insertBefore(message, button);

        return;
    }


    openRisks.forEach(risk => {

        const row = createElement(
            "div",
            "alert-row"
        );

        const information = createElement("div");

        information.append(

            createElement(
                "h3",
                "",
                risk.title
            ),

            createElement(
                "p",
                "",
                workflowEmployeeName(risk.employeeId)
            )

        );


        row.append(

            information,

            createElement(
                "span",
                "badge " +
                (risk.severity === "High" ? "high" : "medium"),
                risk.severity
            )

        );

        panel.insertBefore(row, button);

    });

}


// =========================================
// 6. AUDIT EVENT DESCRIPTIONS
// =========================================

function getAuditDetails(event) {

    const details = [];
// Step 8: Emergency access information.

if (event.incidentId) {

    details.push(
        "Incident: " + event.incidentId
    );

}

if (event.accessType) {

    details.push(
        "Access type: " + event.accessType
    );

}

if (event.reviewOutcome) {

    details.push(
        "Review outcome: " + event.reviewOutcome
    );

}

if (event.reviewedBy) {

    details.push(
        "Reviewed by: " + event.reviewedBy
    );

}

if (event.notifiedTo) {

    details.push(
        "Notification addressed to: " +
        event.notifiedTo
    );

}

    if (event.reason) {
        details.push("Reason: " + event.reason);
    }

    if (event.duration) {
        details.push(
            "Duration: " + formatDuration(event.duration)
        );
    }

    if (event.requestId) {
        details.push("Request: " + event.requestId);
    }

    if (event.grantId) {
        details.push("Grant: " + event.grantId);
    }

    if (event.riskId) {
        details.push("Risk: " + event.riskId);
    }

    if (event.expiresAt) {
        details.push(
            "Expiry: " + workflowDate(event.expiresAt)
        );
    }

    if (event.resolution) {
        details.push(event.resolution);
    }

    if (typeof event.remainingAccess === "boolean") {

        details.push(

            event.remainingAccess

                ? "Another known permission source remains."

                : "No other known source of this permission remains."

        );

    }

    if (typeof event.beforeCount === "number") {

        details.push(
            "Known permissions: " +
            event.beforeCount +
            " → " +
            event.afterCount
        );

    }

    if (event.processedAt) {

        details.push(
            "Processed at: " +
            workflowDate(event.processedAt)
        );

    }


    return details.join("\n") || "No additional details.";

}


// =========================================
// 7. AUDIT FILTERS
// =========================================

function populateAuditFilters() {

    const eventFilter =
        document.getElementById("audit-event-filter");

    const databaseFilter =
        document.getElementById("audit-database-filter");


    const selectedEvent = eventFilter.value;

    const selectedDatabase = databaseFilter.value;


    eventFilter.replaceChildren();

    databaseFilter.replaceChildren();


    function addOption(select, value, text) {

        const option = createElement(
            "option",
            "",
            text
        );

        option.value = value;

        select.appendChild(option);

    }


    addOption(eventFilter, "All", "All events");

    addOption(databaseFilter, "All", "All databases");


    const eventTypes = [
        ...new Set(
            workflowAuditEvents.map(event => event.event)
        )
    ].sort();


    eventTypes.forEach(type => {

        addOption(eventFilter, type, type);

    });


    databases.forEach(database => {

        addOption(
            databaseFilter,
            database.id,
            database.name
        );

    });


    if (eventTypes.includes(selectedEvent)) {

        eventFilter.value = selectedEvent;

    }


    if (databases.some(
        database => database.id === selectedDatabase
    )) {

        databaseFilter.value = selectedDatabase;

    }

}


function getFilteredAuditEvents() {

    const search = document.getElementById(
        "audit-search"
    ).value.trim().toLowerCase();


    const eventType = document.getElementById(
        "audit-event-filter"
    ).value;


    const databaseId = document.getElementById(
        "audit-database-filter"
    ).value;


    return workflowAuditEvents.filter(event => {

        const searchableText = [

            event.event,
            event.actor,
            event.id,
            event.action,
            event.object,
            workflowEmployeeName(event.employeeId),
            workflowDatabaseName(event.database),
            getAuditDetails(event),
            workflowDate(event.timestamp)

        ].join(" ").toLowerCase();


        return (

            (!search || searchableText.includes(search)) &&

            (eventType === "All" ||
             event.event === eventType) &&

            (databaseId === "All" ||
             event.database === databaseId)

        );

    }).sort(
        (first, second) =>
            second.timestamp - first.timestamp
    );

}


// =========================================
// 8. DISPLAY AUDIT TRAIL
// =========================================

function auditAccountName(event) {

    return event.employeeId
        ? workflowEmployeeName(event.employeeId)
        : "Not applicable";

}


function auditDatabaseName(event) {

    if (!event.database) {
        return "Not applicable";
    }

    return workflowDatabaseName(event.database) +
        (event.object ? "." + event.object : "");

}


function renderAuditTrail() {

    populateAuditFilters();


    document.getElementById(
        "audit-total-count"
    ).textContent = workflowAuditEvents.length;


    document.getElementById(
        "audit-grant-count"
    ).textContent = workflowAuditEvents.filter(
        event => event.event === "Temporary access granted"
    ).length;


    document.getElementById(
        "audit-resolution-count"
    ).textContent = workflowAuditEvents.filter(
        event => event.event === "Risk resolved"
    ).length;


    const events = getFilteredAuditEvents();

    const body = document.getElementById("audit-body");

    body.replaceChildren();


    document.getElementById(
        "audit-result-count"
    ).textContent =

        "Showing " + events.length +
        " of " + workflowAuditEvents.length +
        " audit records.";


    if (events.length === 0) {

        const row = document.createElement("tr");

        const cell = createElement(
            "td",
            "empty-state",
            "No audit records match your filters."
        );

        cell.colSpan = 7;

        row.appendChild(cell);

        body.appendChild(row);

        return;

    }


    events.forEach(event => {

        const row = document.createElement("tr");


        row.append(

            createElement(
                "td",
                "",
                workflowDate(event.timestamp)
            ),

            createElement(
                "td",
                "audit-event-name",
                event.event
            ),

            createElement(
                "td",
                "",
                event.actor || "Unknown"
            ),

            createElement(
                "td",
                "",
                auditAccountName(event)
            ),

            createElement(
                "td",
                "",
                auditDatabaseName(event)
            ),

            createElement(
                "td",
                "",
                event.action || "Not applicable"
            ),

            createElement(
                "td",
                "audit-details",
                getAuditDetails(event)
            )

        );


        body.appendChild(row);

    });

}


// =========================================
// 9. CSV EXPORT
// =========================================

function escapeCSV(value) {

    let text = String(value ?? "");


    // Reduce spreadsheet formula-injection risk.

    if (/^[\s]*[=+\-@]/.test(text) ||
        /^[\t\r\n]/.test(text)) {

        text = "'" + text;

    }


    // Escape quotes and preserve commas and newlines.

    return '"' + text.replace(/"/g, '""') + '"';

}


function exportAuditCSV() {

    const events = getFilteredAuditEvents();


    if (events.length === 0) {

        showToast(
            "There are no matching audit records to export.",
            "warning"
        );

        return;

    }


    const rows = [

        [
            "Event ID",
            "Date and Time",
            "Event",
            "Performed By",
            "Affected Account",
            "Database / Object",
            "Permission",
            "Details"
        ]

    ];


    events.forEach(event => {

        rows.push([

            event.id,
            workflowDate(event.timestamp),
            event.event,
            event.actor || "Unknown",
            auditAccountName(event),
            auditDatabaseName(event),
            event.action || "Not applicable",
            getAuditDetails(event)

        ]);

    });


    const csv = rows.map(

        row => row.map(escapeCSV).join(",")

    ).join("\r\n");


    // UTF-8 BOM improves compatibility with Excel.

    const blob = new Blob(
        ["\uFEFF" + csv],
        {
            type: "text/csv;charset=utf-8;"
        }
    );


    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    const date = new Date().toISOString().slice(0, 10);


    link.href = url;

    link.download =

        "AccessGuard_Audit_" + date + ".csv";


    document.body.appendChild(link);

    link.click();

    link.remove();


    setTimeout(
        () => URL.revokeObjectURL(url),
        1000
    );


    showToast(
        events.length + " audit records prepared for export."
    );

}


// =========================================
// 10. EVENT LISTENERS
// =========================================

document.getElementById("risk-filter")
    .addEventListener("change", renderRiskCentre);


document.getElementById("close-investigation")
    .addEventListener("click", () => {

        document.getElementById(
            "risk-investigation"
        ).hidden = true;

    });


document.getElementById("audit-search")
    .addEventListener("input", renderAuditTrail);


document.getElementById("audit-event-filter")
    .addEventListener("change", renderAuditTrail);


document.getElementById("audit-database-filter")
    .addEventListener("change", renderAuditTrail);


document.getElementById("export-audit")
    .addEventListener("click", exportAuditCSV);


document.getElementById("clear-audit-filters")
    .addEventListener("click", () => {

        document.getElementById(
            "audit-search"
        ).value = "";

        document.getElementById(
            "audit-event-filter"
        ).value = "All";

        document.getElementById(
            "audit-database-filter"
        ).value = "All";

        renderAuditTrail();

    });


// Refresh the relevant module when opened.

document.querySelectorAll('[data-page="risks"]')
    .forEach(button => {

        button.addEventListener(
            "click",
            renderRiskCentre
        );

    });


document.querySelectorAll('[data-page="audit"]')
    .forEach(button => {

        button.addEventListener(
            "click",
            renderAuditTrail
        );

    });


// Keep the audit screen updated if a temporary
// permission expires while the auditor is viewing it.

let lastAuditLength = workflowAuditEvents.length;

setInterval(() => {

    if (workflowAuditEvents.length !== lastAuditLength) {

        lastAuditLength = workflowAuditEvents.length;

        if (
            document.getElementById("audit")
                .classList.contains("active-page")
        ) {

            renderAuditTrail();

        }

    }

}, 1000);


// =========================================
// 11. INITIALISE GOVERNANCE MODULES
// =========================================

function initialiseGovernance() {

    renderRiskCentre();

    renderAuditTrail();

    refreshDashboardRisks();

    refreshWorkflowDashboard();

    saveWorkflowState();

    console.log(
        "Risk Centre and Audit Trail successfully initialised."
    );

}

initialiseGovernance();
