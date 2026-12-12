
// =========================================
// ACCESSGUARD - STEP 8
// EMERGENCY BREAK-GLASS ACCESS
// =========================================


// =========================================
// 1. EMERGENCY ACCESS POLICY
// =========================================

const EMERGENCY_POLICY = {

    authorisedResponders: [
        "EMP001", // Aisha
        "EMP005"  // Neha
    ],

    allowedActions: [
        "SELECT",
        "UPDATE",
        "INSERT"
    ],

    allowedDurations: [
        1, 5, 15, 30
    ],

    maximumDuration: 30,

    reviewer: "Meera"

};


// =========================================
// 2. CONNECT HTML ELEMENTS
// =========================================

const emergencyForm =
    document.getElementById("emergency-form");

const emergencyEmployee =
    document.getElementById("emergency-employee");

const emergencyIncident =
    document.getElementById("emergency-incident");

const emergencyDatabase =
    document.getElementById("emergency-database");

const emergencyObject =
    document.getElementById("emergency-object");

const emergencyPermission =
    document.getElementById("emergency-permission");

const emergencyDuration =
    document.getElementById("emergency-duration");

const emergencyReason =
    document.getElementById("emergency-reason");

const emergencyConfirmation =
    document.getElementById("emergency-confirmation");

const emergencyFeedback =
    document.getElementById("emergency-feedback");


// =========================================
// 3. HELPER FUNCTIONS
// =========================================

function getEmergencyGrants() {

    return temporaryGrants.filter(
        grant => grant.accessType === "Emergency"
    );

}


function getEmergencyGrant(grantId) {

    return getEmergencyGrants().find(
        grant => grant.id === grantId
    );

}


function isAuthorisedResponder(employeeId) {

    const employee = getEmployee(employeeId);

    return Boolean(

        employee &&

        !employee.disabled &&

        employee.type === "Employee" &&

        EMERGENCY_POLICY.authorisedResponders.includes(
            employeeId
        )

    );

}


function emergencyOption(select, value, text) {

    const option = createElement(
        "option",
        "",
        text
    );

    option.value = value;

    select.appendChild(option);

}


function emergencyMessage(message, isError = false) {

    emergencyFeedback.textContent = message;

    emergencyFeedback.classList.toggle(
        "error-message",
        isError
    );

}


// =========================================
// 4. POPULATE EMERGENCY FORM
// =========================================

function populateEmergencyForm() {

    emergencyEmployee.replaceChildren();

    employees
        .filter(employee =>
            isAuthorisedResponder(employee.id)
        )
        .forEach(employee => {

            emergencyOption(

                emergencyEmployee,

                employee.id,

                employee.name +
                " — " +
                employee.position

            );

        });


    emergencyDatabase.replaceChildren();

    databases.forEach(database => {

        emergencyOption(

            emergencyDatabase,

            database.id,

            database.name +
            " — " +
            database.engine

        );

    });


    populateEmergencyObjects();

}


function populateEmergencyObjects() {

    emergencyObject.replaceChildren();

    const database =
        getDatabase(emergencyDatabase.value);

    if (!database) {
        return;
    }

    database.objects.forEach(object => {

        emergencyOption(
            emergencyObject,
            object,
            object
        );

    });

}


emergencyDatabase.addEventListener(
    "change",
    populateEmergencyObjects
);


// =========================================
// 5. ACTIVATE EMERGENCY ACCESS
// =========================================

emergencyForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const employee =
            getEmployee(emergencyEmployee.value);

        const database =
            getDatabase(emergencyDatabase.value);

        const incidentId =
            emergencyIncident.value.trim().toUpperCase();

        const object = emergencyObject.value;

        const action = emergencyPermission.value;

        const duration =
            Number(emergencyDuration.value);

        const reason = emergencyReason.value.trim();


        // Validate responder eligibility.

        if (
            !employee ||
            !isAuthorisedResponder(employee.id)
        ) {

            emergencyMessage(
                "This account is not an authorised responder.",
                true
            );

            return;

        }


        // Validate the incident reference.

        if (!/^INC-[A-Z0-9-]{3,46}$/.test(incidentId)) {

            emergencyMessage(
                "Enter a valid incident reference, " +
                "such as INC-2026-001.",
                true
            );

            return;

        }


        // Validate database scope, action and duration.

        if (

            !database ||

            !database.objects.includes(object) ||

            !EMERGENCY_POLICY.allowedActions.includes(action) ||

            !EMERGENCY_POLICY.allowedDurations.includes(duration) ||

            duration > EMERGENCY_POLICY.maximumDuration ||

            reason.length < 20 ||

            reason.length > 500 ||

            !emergencyConfirmation.checked

        ) {

            emergencyMessage(
                "Complete all emergency access requirements.",
                true
            );

            return;

        }


        // Prevent identical active emergency grants.

        const duplicate = getEmergencyGrants().some(

            grant =>

                grant.employeeId === employee.id &&

                grant.database === database.id &&

                grant.object === object &&

                grant.action === action &&

                grant.expiresAt > Date.now()

        );


        if (duplicate) {

            emergencyMessage(
                "An identical emergency grant is already active.",
                true
            );

            return;

        }


        // Check existing known effective permissions.

        const alreadyHasAccess =
            getEffectivePermissions(employee.id)
                .some(permission =>

                    permission.database === database.id &&

                    permission.object === object &&

                    permission.action === action

                );


        if (alreadyHasAccess) {

            emergencyMessage(
                "This responder already has the requested " +
                "effective permission. Emergency elevation " +
                "is unnecessary.",
                true
            );

            return;

        }


        // Warn about incomplete database coverage.

        if (database.coverage !== "Verified") {

            const proceed = window.confirm(

                "Database inventory coverage is incomplete. " +

                "Additional access risks may be unknown. " +

                "Continue with emergency activation?"

            );

            if (!proceed) {
                return;
            }

        }


        // Confirm the exceptional access decision.

        const confirmed = window.confirm(

            "Activate emergency access for " +

            employee.name +

            " on " +

            database.name +

            "." +

            object +

            " for " +

            duration +

            " minute(s)?"

        );


        if (!confirmed) {
            return;
        }


        const now = Date.now();


        // Create an emergency temporary grant.

        const grant = {

            id: generateWorkflowId("EMG"),

            accessType: "Emergency",

            incidentId: incidentId,

            employeeId: employee.id,

            database: database.id,

            object: object,

            action: action,

            reason: reason,

            // Policy-based activation, not human approval.

            approvedBy: "Break-glass policy",

            grantedAt: now,

            duration: duration,

            expiresAt:
                now + duration * 60 * 1000,

            warningSent: false,

            expiryRecorded: false,

            reviewStatus: "Pending",

            reviewedBy: null,

            reviewedAt: null,

            reviewOutcome: null,

            reviewNote: null

        };


        // Reuse the existing temporary access engine.

        temporaryGrants.push(grant);


        // Record emergency activation.

        recordWorkflowEvent(

            "Emergency access activated",

            employee.name,

            {

                grantId: grant.id,

                accessType: "Emergency",

                incidentId: incidentId,

                employeeId: employee.id,

                database: database.id,

                object: object,

                action: action,

                reason: reason,

                duration: duration,

                expiresAt: grant.expiresAt

            },

            now

        );


        // Record a simulated administrator notification.

        recordWorkflowEvent(

            "Emergency notification issued",

            "System",

            {

                grantId: grant.id,

                accessType: "Emergency",

                incidentId: incidentId,

                employeeId: employee.id,

                database: database.id,

                object: object,

                action: action,

                notifiedTo: EMERGENCY_POLICY.reviewer

            },

            now

        );


        // Persist and update connected modules.

        saveWorkflowState();

        renderTemporaryAccess();

        renderExplorer();

        refreshWorkflowDashboard();

        renderAuditTrail();

        renderEmergencyCentre();


        emergencyIncident.value = "";

        emergencyReason.value = "";

        emergencyConfirmation.checked = false;


        emergencyMessage(

            "Emergency access activated. " +

            "Administrator notification recorded. " +

            "Post-incident review is required."

        );


        showToast(

            "Emergency access activated for " +

            employee.name +

            ". Administrator notification recorded.",

            "warning"

        );

    }

);


// =========================================
// 6. EMERGENCY STATISTICS
// =========================================

function updateEmergencyStatistics() {

    const grants = getEmergencyGrants();


    const active = grants.filter(
        grant => grant.expiresAt > Date.now()
    );


    const pending = grants.filter(

        grant =>

            grant.expiresAt <= Date.now() &&

            grant.reviewStatus === "Pending"

    );


    const reviewed = grants.filter(
        grant => grant.reviewStatus === "Completed"
    );


    document.getElementById(
        "emergency-active-count"
    ).textContent = active.length;


    document.getElementById(
        "emergency-pending-count"
    ).textContent = pending.length;


    document.getElementById(
        "emergency-reviewed-count"
    ).textContent = reviewed.length;

}


// =========================================
// 7. DISPLAY ACTIVE EMERGENCY ACCESS
// =========================================

function renderActiveEmergencyGrants() {

    const container = document.getElementById(
        "emergency-active-list"
    );

    container.replaceChildren();


    const grants = getEmergencyGrants().filter(
        grant => grant.expiresAt > Date.now()
    );


    if (grants.length === 0) {

        container.appendChild(

            createElement(
                "p",
                "empty-state",
                "No active emergency grants."
            )

        );

        return;

    }


    grants.forEach(grant => {

        const card = createElement(
            "div",
            "emergency-grant-card"
        );


        const heading = createElement(
            "div",
            "workflow-card-heading"
        );


        heading.append(

            createElement(
                "h3",
                "",
                workflowEmployeeName(grant.employeeId)
            ),

            createElement(
                "span",
                "badge high",
                "Emergency · Active"
            )

        );


        const details = createElement(
            "div",
            "request-details"
        );


        details.append(

            workflowDetail(
                "Incident",
                grant.incidentId
            ),

            workflowDetail(
                "Database",
                workflowDatabaseName(grant.database)
            ),

            workflowDetail(
                "Object",
                grant.object
            ),

            workflowDetail(
                "Permission",
                grant.action
            ),

            workflowDetail(
                "Activation method",
                "Break-glass policy"
            ),

            workflowDetail(
                "Review requirement",
                "Mandatory after expiry"
            )

        );


        const countdown = createElement(

            "div",

            "countdown",

            formatCountdown(
                getRemainingTime(grant)
            )

        );


        countdown.id = "emergency-timer-" + grant.id;


        card.append(

            heading,

            details,

            createElement(
                "p",
                "muted",
                "Emergency access expires in"
            ),

            countdown,

            createElement(

                "p",

                "muted",

                "Expires at: " +

                workflowDate(grant.expiresAt)

            ),

            createElement(

                "div",

                "justification-box",

                "Incident justification:\n" +

                grant.reason

            )

        );


        container.appendChild(card);

    });

}


// =========================================
// 8. ADMINISTRATOR NOTIFICATIONS
// =========================================

function renderEmergencyNotifications() {

    const container = document.getElementById(
        "emergency-notifications"
    );

    container.replaceChildren();


    const notifications =
        workflowAuditEvents.filter(

            event =>

                event.event ===
                "Emergency notification issued"

        );


    if (notifications.length === 0) {

        container.appendChild(

            createElement(
                "p",
                "empty-state",
                "No emergency notifications recorded."
            )

        );

        return;

    }


    notifications.slice(0, 20).forEach(event => {

        const item = createElement(
            "div",
            "emergency-notification"
        );


        item.append(

            createElement(

                "strong",

                "",

                "Emergency alert — " +

                event.incidentId

            ),

            createElement(

                "p",

                "",

                workflowEmployeeName(event.employeeId) +

                " activated " +

                event.action +

                " access on " +

                workflowDatabaseName(event.database)

            ),

            createElement(

                "p",

                "",

                "Recipient: " +

                event.notifiedTo +

                " · " +

                workflowDate(event.timestamp)

            )

        );


        container.appendChild(item);

    });

}


// =========================================
// 9. POST-INCIDENT REVIEW QUEUE
// =========================================

function renderEmergencyReviews() {

    const container = document.getElementById(
        "emergency-review-list"
    );

    container.replaceChildren();


    const grants = getEmergencyGrants().filter(

        grant =>

            grant.expiresAt <= Date.now() &&

            grant.reviewStatus === "Pending"

    );


    if (grants.length === 0) {

        container.appendChild(

            createElement(
                "p",
                "empty-state",
                "No expired emergency grants awaiting review."
            )

        );

        return;

    }


    grants.forEach(grant => {

        const card = createElement(
            "div",
            "review-card"
        );


        const heading = createElement(
            "div",
            "workflow-card-heading"
        );


        heading.append(

            createElement(
                "h3",
                "",
                grant.incidentId
            ),

            createElement(
                "span",
                "badge medium",
                "Review required"
            )

        );


        const details = createElement(
            "div",
            "request-details"
        );


        details.append(

            workflowDetail(
                "Responder",
                workflowEmployeeName(grant.employeeId)
            ),

            workflowDetail(
                "Reviewer",
                EMERGENCY_POLICY.reviewer
            ),

            workflowDetail(
                "Database",
                workflowDatabaseName(grant.database)
            ),

            workflowDetail(
                "Permission",
                grant.action
            ),

            workflowDetail(
                "Granted at",
                workflowDate(grant.grantedAt)
            ),

            workflowDetail(
                "Expired at",
                workflowDate(grant.expiresAt)
            )

        );


        card.append(

            heading,

            details,

            createElement(

                "div",

                "justification-box",

                "Original incident justification:\n" +

                grant.reason

            )

        );


        // Review outcome selection.

        const outcomeGroup =
            createElement("div", "form-group");

        const outcomeLabel = createElement(
            "label",
            "",
            "Review outcome"
        );

        const outcome =
            document.createElement("select");

        outcome.id = "review-outcome-" + grant.id;

        outcomeLabel.htmlFor = outcome.id;


        emergencyOption(
            outcome,
            "Justified",
            "Justified — Emergency use appropriate"
        );

        emergencyOption(
            outcome,
            "Policy violation",
            "Policy violation — Escalation required"
        );


        outcomeGroup.append(
            outcomeLabel,
            outcome
        );


        // Mandatory reviewer explanation.

        const noteGroup =
            createElement("div", "form-group");

        const noteLabel = createElement(
            "label",
            "",
            "Review justification"
        );

        const note =
            document.createElement("textarea");

        note.id = "review-note-" + grant.id;

        note.rows = 4;

        note.maxLength = 500;

        note.placeholder =
            "Explain whether emergency access was appropriate...";

        noteLabel.htmlFor = note.id;

        noteGroup.append(noteLabel, note);


        const button = createElement(
            "button",
            "primary-button",
            "Complete Post-Incident Review"
        );

        button.style.marginTop = "16px";


        button.addEventListener("click", () => {

            completeEmergencyReview(

                grant.id,

                outcome.value,

                note.value.trim()

            );

        });


        card.append(

            outcomeGroup,

            noteGroup,

            button

        );


        container.appendChild(card);

    });

}


// =========================================
// 10. COMPLETE POST-INCIDENT REVIEW
// =========================================

function completeEmergencyReview(
    grantId,
    outcome,
    note
) {

    const grant = getEmergencyGrant(grantId);


    // Review only expired, unreviewed grants.

    if (

        !grant ||

        grant.expiresAt > Date.now() ||

        grant.reviewStatus !== "Pending"

    ) {

        showToast(
            "This grant is not eligible for review.",
            "warning"
        );

        return;

    }


    if (

        !["Justified", "Policy violation"].includes(outcome) ||

        note.length < 15 ||

        note.length > 500

    ) {

        showToast(

            "Select a review outcome and provide " +

            "a justification of at least 15 characters.",

            "warning"

        );

        return;

    }


    // Maintain separation between responder and reviewer.

    if (
        workflowEmployeeName(grant.employeeId) ===
        EMERGENCY_POLICY.reviewer
    ) {

        showToast(
            "Responders cannot review their own emergency access.",
            "warning"
        );

        return;

    }


    grant.reviewStatus = "Completed";

    grant.reviewOutcome = outcome;

    grant.reviewNote = note;

    grant.reviewedBy = EMERGENCY_POLICY.reviewer;

    grant.reviewedAt = Date.now();


    // Record the review decision.

    recordWorkflowEvent(

        "Emergency access reviewed",

        EMERGENCY_POLICY.reviewer,

        {

            grantId: grant.id,

            accessType: "Emergency",

            incidentId: grant.incidentId,

            employeeId: grant.employeeId,

            database: grant.database,

            object: grant.object,

            action: grant.action,

            reviewOutcome: outcome,

            reviewedBy: grant.reviewedBy,

            reason: note

        },

        grant.reviewedAt

    );


    // Flag inappropriate emergency access for follow-up.

    if (outcome === "Policy violation") {

        recordWorkflowEvent(

            "Emergency escalation required",

            EMERGENCY_POLICY.reviewer,

            {

                grantId: grant.id,

                accessType: "Emergency",

                incidentId: grant.incidentId,

                employeeId: grant.employeeId,

                database: grant.database,

                object: grant.object,

                action: grant.action,

                reviewOutcome: outcome,

                reason: note

            }

        );

    }


    saveWorkflowState();

    renderEmergencyCentre();

    renderAuditTrail();

    refreshWorkflowDashboard();


    showToast(

        outcome === "Policy violation"

            ? "Review completed. Escalation requirement recorded."

            : "Post-incident review completed.",

        outcome === "Policy violation"

            ? "warning"

            : "success"

    );

}


// =========================================
// 11. EMERGENCY ACCESS HISTORY
// =========================================

function renderEmergencyHistory() {

    const body =
        document.getElementById("emergency-history");

    body.replaceChildren();


    const grants = getEmergencyGrants().sort(

        (first, second) =>

            second.grantedAt - first.grantedAt

    );


    if (grants.length === 0) {

        const row = document.createElement("tr");

        const cell = createElement(

            "td",

            "empty-state",

            "No emergency access history yet."

        );

        cell.colSpan = 7;

        row.appendChild(cell);

        body.appendChild(row);

        return;

    }


    grants.forEach(grant => {

        const row = document.createElement("tr");


        row.append(

            createElement(
                "td",
                "",
                grant.incidentId
            ),

            createElement(
                "td",
                "",
                workflowEmployeeName(grant.employeeId)
            ),

            createElement(
                "td",
                "",
                workflowDatabaseName(grant.database)
            ),

            createElement(
                "td",
                "",
                grant.action
            )

        );


        const active =
            grant.expiresAt > Date.now();


        const statusCell =
            document.createElement("td");

        statusCell.appendChild(

            workflowStatusBadge(
                active ? "Active" : "Expired"
            )

        );


        const reviewCell =
            document.createElement("td");

        const completed =
            grant.reviewStatus === "Completed";


        reviewCell.appendChild(

            createElement(

                "span",

                "badge " +

                (completed ? "verified" : "medium"),

                completed

                    ? "Completed"

                    : active

                        ? "Due after expiry"

                        : "Review required"

            )

        );


        const outcomeCell = createElement(

            "td",

            "emergency-outcome",

            grant.reviewOutcome || "Not reviewed"

        );


        if (completed) {

            outcomeCell.appendChild(

                createElement(

                    "p",

                    "muted",

                    "Reviewed by " + grant.reviewedBy +

                    " · " +

                    workflowDate(grant.reviewedAt)

                )

            );

        }


        row.append(
            statusCell,
            reviewCell,
            outcomeCell
        );


        body.appendChild(row);

    });

}


// =========================================
// 12. RENDER EMERGENCY MODULE
// =========================================

let emergencyRenderSignature = "";


function getEmergencyRenderSignature() {

    return JSON.stringify(

        getEmergencyGrants().map(grant => ({

            id: grant.id,

            active: grant.expiresAt > Date.now(),

            reviewStatus: grant.reviewStatus,

            reviewOutcome: grant.reviewOutcome

        }))

    );

}


function renderEmergencyCentre() {

    updateEmergencyStatistics();

    renderActiveEmergencyGrants();

    renderEmergencyNotifications();

    renderEmergencyReviews();

    renderEmergencyHistory();


    emergencyRenderSignature =
        getEmergencyRenderSignature();

}


// =========================================
// 13. LIVE EMERGENCY COUNTDOWN
// =========================================

function updateEmergencyCountdowns() {

    getEmergencyGrants().forEach(grant => {

        const timer = document.getElementById(

            "emergency-timer-" + grant.id

        );


        if (timer) {

            timer.textContent = formatCountdown(

                getRemainingTime(grant)

            );

        }

    });


    updateEmergencyStatistics();


    // Rebuild the interface only when a grant
    // changes status, rather than every second.
    // This prevents review notes from constantly resetting.

    if (

        getEmergencyRenderSignature() !==

        emergencyRenderSignature

    ) {

        renderEmergencyCentre();

    }

}


// =========================================
// 14. INITIALISE THE EMERGENCY MODULE
// =========================================

function initialiseEmergencyAccess() {

    populateEmergencyForm();

    renderEmergencyCentre();


    document.querySelectorAll(
        '[data-page="emergency"]'
    ).forEach(button => {

        button.addEventListener("click", () => {

            populateEmergencyForm();

            renderEmergencyCentre();

        });

    });


    setInterval(
        updateEmergencyCountdowns,
        1000
    );


    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                updateEmergencyCountdowns();

            }

        }
    );


    console.log(

        "Emergency access module successfully initialised."

    );

}

initialiseEmergencyAccess();
