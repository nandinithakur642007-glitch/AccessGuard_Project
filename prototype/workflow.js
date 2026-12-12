
// =========================================
// ACCESSGUARD - STEP 6
// REQUESTS, APPROVALS AND TEMPORARY ACCESS
// =========================================


// =========================================
// 1. APPLICATION STATE
// =========================================

const WORKFLOW_STORAGE_KEY = "accessguard_workflow_v1";

const workflowAuditEvents = [];

let storageWarningShown = false;


// Generate a unique identifier for sample records.

function generateWorkflowId(prefix) {
    return prefix + "-" +
        Date.now().toString(36) + "-" +
        Math.random().toString(36).slice(2, 8);
}


// =========================================
// 2. LOCALSTORAGE
// =========================================

function saveWorkflowState() {

    try {

       const state = {
    requests: accessRequests,
    grants: temporaryGrants,
    auditEvents: workflowAuditEvents,

    // Step 7: Persist governance changes.
    risks: risks,

    accounts: employees.map(employee => ({
        id: employee.id,
        disabled: employee.disabled === true,
        directPermissions: employee.directPermissions
    }))
};

        localStorage.setItem(
            WORKFLOW_STORAGE_KEY,
            JSON.stringify(state)
        );

    } catch (error) {

        console.error("Could not save workflow:", error);

        if (!storageWarningShown) {

            storageWarningShown = true;

            showToast(
                "Browser storage is unavailable. " +
                "Changes may be lost when you refresh.",
                "warning"
            );

        }
    }
}


function loadWorkflowState() {

    try {

        const savedData =
            localStorage.getItem(WORKFLOW_STORAGE_KEY);

        if (!savedData) {
            return;
        }

        const state = JSON.parse(savedData);

        if (
            !Array.isArray(state.requests) ||
            !Array.isArray(state.grants) ||
            !Array.isArray(state.auditEvents)
        ) {
            throw new Error("Invalid saved workflow data");
        }

        // Replace contents without replacing the arrays.
        // This keeps Step 5 connected to the same data.

        accessRequests.splice(
            0,
            accessRequests.length,
            ...state.requests
        );

        temporaryGrants.splice(
            0,
            temporaryGrants.length,
            ...state.grants
        );

        workflowAuditEvents.splice(
            0,
            workflowAuditEvents.length,
            ...state.auditEvents
        );
// Step 7: Restore saved risk information.

if (Array.isArray(state.risks)) {

    risks.splice(
        0,
        risks.length,
        ...state.risks
    );

}


// Step 7: Restore account and permission changes.

if (Array.isArray(state.accounts)) {

    state.accounts.forEach(savedAccount => {

        const employee = getEmployee(savedAccount.id);

        if (!employee) {
            return;
        }

        employee.disabled =
            savedAccount.disabled === true;

        if (Array.isArray(savedAccount.directPermissions)) {

            employee.directPermissions =
                savedAccount.directPermissions;

        }

    });

}
    } catch (error) {

        console.error("Could not load saved workflow:", error);

        showToast(
            "Saved data could not be loaded. " +
            "Using the initial sample data.",
            "warning"
        );

    }
}


// =========================================
// 3. HELPER FUNCTIONS
// =========================================

function workflowDate(timestamp) {

    return timestamp
        ? new Date(timestamp).toLocaleString("en-IN")
        : "Not recorded";

}


function formatDuration(minutes) {

    if (minutes < 60) {
        return minutes + " min";
    }

    if (minutes === 1440) {
        return "24 hours";
    }

    return (minutes / 60) + " hour(s)";
}


function formatCountdown(milliseconds) {

    const totalSeconds = Math.max(
        0,
        Math.ceil(milliseconds / 1000)
    );

    const hours = Math.floor(totalSeconds / 3600);

    const minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
        .map(value => String(value).padStart(2, "0"))
        .join(":");
}


function getRemainingTime(grant) {

    return Math.max(
        0,
        grant.expiresAt - Date.now()
    );

}


function getWarningThreshold(grant) {

    // 15 seconds before expiry for short demo grants.
    // One minute before expiry for longer grants.

    return grant.duration <= 1 ? 15000 : 60000;

}


function isExpiringSoon(grant) {

    const remaining = getRemainingTime(grant);

    return remaining > 0 &&
        remaining <= getWarningThreshold(grant);

}


function workflowEmployeeName(id) {

    return getEmployee(id)?.name || "Unknown account";

}


function workflowDatabaseName(id) {

    return getDatabase(id)?.name || "Unknown database";

}


function workflowDetail(label, value) {

    const item = createElement("div", "detail-item");

    item.append(
        createElement("span", "", label),
        createElement("strong", "", value)
    );

    return item;
}


function workflowStatusBadge(status) {

    const classNames = {
        Pending: "medium",
        Approved: "verified",
        Rejected: "high",
        Active: "verified",
        Expired: "neutral"
    };

    return createElement(
        "span",
        "badge " + (classNames[status] || "neutral"),
        status
    );

}


// =========================================
// 4. TOAST NOTIFICATIONS
// =========================================

function showToast(message, type = "success") {

    const container =
        document.getElementById("toast-container");

    const toast = createElement(
        "div",
        "toast " + type,
        message
    );

    container.appendChild(toast);

    setTimeout(() => {

        toast.remove();

    }, 6000);
}


// =========================================
// 5. AUDIT EVENT FOUNDATION
// =========================================

function recordWorkflowEvent(
    event,
    actor,
    details,
    timestamp = Date.now()
) {

    workflowAuditEvents.unshift({
        id: generateWorkflowId("AUD"),
        event: event,
        actor: actor,
        timestamp: timestamp,
        ...details
    });

}


// =========================================
// 6. INITIALISE REQUEST FORM
// =========================================

const requestForm =
    document.getElementById("access-request-form");

const requestEmployee =
    document.getElementById("request-employee");

const requestDatabase =
    document.getElementById("request-database");

const requestObject =
    document.getElementById("request-object");

const requestPermission =
    document.getElementById("request-permission");

const requestDuration =
    document.getElementById("request-duration");

const requestReason =
    document.getElementById("request-reason");

const requestFeedback =
    document.getElementById("request-feedback");


function populateRequestForm() {

    requestEmployee.replaceChildren();

    employees
        .filter(employee => employee.type === "Employee")
        .forEach(employee => {

            const option = createElement(
                "option",
                "",
                employee.name + " — " + employee.position
            );

            option.value = employee.id;

            requestEmployee.appendChild(option);

        });

    requestDatabase.replaceChildren();

    databases.forEach(database => {

        const option = createElement(
            "option",
            "",
            database.name + " — " + database.engine
        );

        option.value = database.id;

        requestDatabase.appendChild(option);

    });

    populateRequestObjects();
}


function populateRequestObjects() {

    const database = getDatabase(requestDatabase.value);

    requestObject.replaceChildren();

    if (!database) {
        return;
    }

    database.objects.forEach(object => {

        const option = createElement(
            "option",
            "",
            object
        );

        option.value = object;

        requestObject.appendChild(option);

    });
}


requestDatabase.addEventListener(
    "change",
    populateRequestObjects
);


// =========================================
// 7. SUBMIT AN ACCESS REQUEST
// =========================================

requestForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const employee = getEmployee(requestEmployee.value);

    const database = getDatabase(requestDatabase.value);

    const reason = requestReason.value.trim();

    const duration = Number(requestDuration.value);

    const allowedActions = [
        "SELECT", "INSERT", "UPDATE", "DELETE"
    ];

    const allowedDurations = [
        1, 15, 30, 60, 120, 1440
    ];


    // Validate submitted information.

    if (
        !employee ||
        employee.type !== "Employee" ||
        !database ||
        !database.objects.includes(requestObject.value) ||
        !allowedActions.includes(requestPermission.value) ||
        !allowedDurations.includes(duration) ||
        reason.length < 10 ||
        reason.length > 500
    ) {

        requestFeedback.textContent =
            "Please provide valid request details.";

        requestFeedback.classList.add("error-message");

        return;
    }


    // Prevent identical pending requests.

    const duplicate = accessRequests.some(request =>

        request.employeeId === employee.id &&
        request.database === database.id &&
        request.object === requestObject.value &&
        request.action === requestPermission.value &&
        request.status === "Pending"

    );

    if (duplicate) {

        requestFeedback.textContent =
            "An identical request is already pending.";

        requestFeedback.classList.add("error-message");

        return;
    }


    // Check whether access is already known to exist.

    const alreadyHasAccess =
        getEffectivePermissions(employee.id)
            .some(permission =>

                permission.database === database.id &&
                permission.object === requestObject.value &&
                permission.action === requestPermission.value

            );

    if (alreadyHasAccess) {

        requestFeedback.textContent =
            "This account already has the requested " +
            "effective permission. Check Access Explorer.";

        requestFeedback.classList.add("error-message");

        return;
    }


    // Create the request.

    const newRequest = {

        id: generateWorkflowId("REQ"),

        employeeId: employee.id,

        database: database.id,

        object: requestObject.value,

        action: requestPermission.value,

        duration: duration,

        reason: reason,

        status: "Pending",

        requestedAt: Date.now(),

        reviewedBy: null,

        reviewedAt: null

    };

    accessRequests.unshift(newRequest);


    // Record the action.

    recordWorkflowEvent(
        "Access requested",
        employee.name,
        {
            requestId: newRequest.id,
            employeeId: newRequest.employeeId,
            database: newRequest.database,
            object: newRequest.object,
            action: newRequest.action,
            reason: newRequest.reason,
            duration: newRequest.duration
        }
    );

    saveWorkflowState();

    renderRequestWorkflow();

    refreshWorkflowDashboard();

    requestReason.value = "";

    requestFeedback.classList.remove("error-message");

    requestFeedback.textContent =
        "Request submitted successfully. Awaiting approval.";

    showToast("New access request submitted.");

});


// =========================================
// 8. APPROVAL QUEUE
// =========================================

function renderApprovalQueue() {

    const queue =
        document.getElementById("approval-queue");

    queue.replaceChildren();

    const pending = accessRequests.filter(
        request => request.status === "Pending"
    );

    if (pending.length === 0) {

        queue.appendChild(
            createElement(
                "p",
                "empty-state",
                "No requests awaiting approval."
            )
        );

        return;
    }


    pending.forEach(request => {

        const card = createElement("div", "request-card");

        const heading = createElement(
            "div",
            "workflow-card-heading"
        );

        const headingText = createElement("div");

        headingText.append(
            createElement(
                "h3",
                "",
                workflowEmployeeName(request.employeeId)
            ),
            createElement("p", "muted", request.id)
        );

        heading.append(
            headingText,
            workflowStatusBadge("Pending")
        );


        const details = createElement(
            "div",
            "request-details"
        );

        details.append(

            workflowDetail(
                "Database",
                workflowDatabaseName(request.database)
            ),

            workflowDetail(
                "Database object",
                request.object
            ),

            workflowDetail(
                "Permission",
                request.action + " — " +
                permissionDescriptions[request.action]
            ),

            workflowDetail(
                "Requested duration",
                formatDuration(request.duration)
            )

        );


        const justification = createElement(
            "div",
            "justification-box",
            "Business justification:\n" + request.reason
        );

        card.append(heading, details, justification);


        // Highlight sensitive actions before approval.

        if (["UPDATE", "DELETE", "INSERT"].includes(
            request.action
        )) {

            card.appendChild(

                createElement(
                    "div",
                    "coverage-warning",
                    "This permission allows changes to " +
                    "database records. Verify that it is necessary."
                )

            );

        }


        // Warn about incomplete inventory.

        const database = getDatabase(request.database);

        if (database?.coverage !== "Verified") {

            card.appendChild(

                createElement(
                    "div",
                    "coverage-warning",
                    "Database coverage is incomplete. " +
                    "Additional access risks may be unknown."
                )

            );

        }


        // Allow the administrator to record a decision note.

        const noteGroup = createElement(
            "div",
            "form-group"
        );

        const noteLabel = createElement(
            "label",
            "",
            "Decision note (required for rejection)"
        );

        const noteInput = document.createElement("textarea");

        noteInput.rows = 2;
        noteInput.maxLength = 500;
        noteInput.placeholder = "Reason for the decision...";
        noteInput.id = "note-" + request.id;

        noteLabel.htmlFor = noteInput.id;

        noteGroup.append(noteLabel, noteInput);


        // Approve and reject buttons.

        const actions = createElement(
            "div",
            "decision-actions"
        );

        const approveButton = createElement(
            "button",
            "approve-button",
            "Approve Request"
        );

        approveButton.addEventListener("click", () => {

            reviewAccessRequest(
                request.id,
                "Approved",
                noteInput.value.trim()
            );

        });


        const rejectButton = createElement(
            "button",
            "reject-button",
            "Reject Request"
        );

        rejectButton.addEventListener("click", () => {

            if (!noteInput.value.trim()) {

                showToast(
                    "Enter a reason before rejecting this request.",
                    "warning"
                );

                noteInput.focus();

                return;
            }

            reviewAccessRequest(
                request.id,
                "Rejected",
                noteInput.value.trim()
            );

        });

        actions.append(approveButton, rejectButton);

        card.append(noteGroup, actions);

        queue.appendChild(card);

    });
}


// =========================================
// 9. APPROVE OR REJECT A REQUEST
// =========================================

function reviewAccessRequest(requestId, decision, note) {

    const request = accessRequests.find(
        item => item.id === requestId
    );

    // Prevent a request from being reviewed twice.

    if (!request || request.status !== "Pending") {
        return;
    }

    if (!["Approved", "Rejected"].includes(decision)) {
        return;
    }
    if (
    decision === "Approved" &&
    getEmployee(request.employeeId)?.disabled
) {
    showToast(
        "Access cannot be granted to a disabled account.",
        "warning"
    );

    return;
}

    if (decision === "Rejected" && !note) {
        return;
    }


    // Prevent Meera from approving her own request.

    if (decision === "Approved" &&
        request.employeeId === "EMP003") {

        showToast(
            "Self-approval is not allowed. " +
            "An independent approver is required.",
            "warning"
        );

        return;
    }


    const now = Date.now();

    request.status = decision;

    request.reviewedBy = "Meera";

    request.reviewedAt = now;

    request.decisionNote = note || "No additional note";


    recordWorkflowEvent(
        "Access " + decision.toLowerCase(),
        "Meera",
        {
            requestId: request.id,
            employeeId: request.employeeId,
            database: request.database,
            object: request.object,
            action: request.action,
            duration: request.duration,
            reason: request.decisionNote
        }
    );


    // Approval creates a time-limited grant.

    if (decision === "Approved") {

        const grant = {

            id: generateWorkflowId("TEMP"),

            requestId: request.id,

            employeeId: request.employeeId,

            database: request.database,

            object: request.object,

            action: request.action,

            approvedBy: "Meera",

            grantedAt: now,

            duration: request.duration,

            expiresAt:
                now + request.duration * 60 * 1000,

            warningSent: false,

            expiryRecorded: false

        };

        temporaryGrants.push(grant);


        recordWorkflowEvent(
            "Temporary access granted",
            "Meera",
            {
                grantId: grant.id,
                requestId: request.id,
                employeeId: grant.employeeId,
                database: grant.database,
                object: grant.object,
                action: grant.action,
                expiresAt: grant.expiresAt,
                duration: grant.duration
            }
        );

        showToast(
            "Request approved. Temporary access granted."
        );

    } else {

        showToast(
            "Request rejected. No access was granted.",
            "warning"
        );

    }


    saveWorkflowState();

    renderRequestWorkflow();

    renderTemporaryAccess();

    renderExplorer();

    refreshWorkflowDashboard();

}


// =========================================
// 10. REQUEST HISTORY
// =========================================

function renderRequestHistory() {

    const body =
        document.getElementById("request-history");

    body.replaceChildren();

    accessRequests.forEach(request => {

        const row = document.createElement("tr");

        row.append(

            createElement("td", "", request.id),

            createElement(
                "td",
                "",
                workflowEmployeeName(request.employeeId)
            ),

            createElement(
                "td",
                "",
                workflowDatabaseName(request.database)
            ),

            createElement("td", "", request.action),

            createElement(
                "td",
                "",
                formatDuration(request.duration)
            )

        );

        const statusCell = document.createElement("td");

        statusCell.appendChild(
            workflowStatusBadge(request.status)
        );

        row.append(
            statusCell,
            createElement(
                "td",
                "",
                request.reviewedBy || "Awaiting review"
            )
        );

        body.appendChild(row);

    });
}


function renderRequestWorkflow() {

    renderApprovalQueue();

    renderRequestHistory();

}


// =========================================
// 11. ACTIVE TEMPORARY ACCESS CARDS
// =========================================

function renderTemporaryAccess() {

    const container =
        document.getElementById("active-grants");

    container.replaceChildren();

    const activeGrants = temporaryGrants.filter(
        grant => getRemainingTime(grant) > 0
    );

    if (activeGrants.length === 0) {

        container.appendChild(

            createElement(
                "p",
                "empty-state",
                "There are no active temporary permissions."
            )

        );

    }


    activeGrants.forEach(grant => {

        const card = createElement("div", "grant-card");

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
           grant.accessType === "Emergency"
    ? createElement(
        "span",
        "badge high",
        "Emergency · Active"
    )
    : workflowStatusBadge("Active")
        );


        const details = createElement(
            "div",
            "request-details"
        );

        details.append(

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
                "Approved by",
                grant.approvedBy
            )

        );


        const countdown = createElement(
            "div",
            "countdown",
            formatCountdown(getRemainingTime(grant))
        );

        countdown.id = "timer-" + grant.id;


        const track = createElement("div", "expiry-track");

        const fill = createElement("div", "expiry-fill");

        fill.id = "progress-" + grant.id;

        track.appendChild(fill);


        card.append(

            heading,

            details,

            createElement("p", "muted", "Time remaining"),

            countdown,

            track,

            createElement(
                "p",
                "muted",
                "Expires at: " +
                workflowDate(grant.expiresAt)
            )

        );

        container.appendChild(card);

    });


    renderExpiredGrants();

    renderAccessNotifications();

    updateCountdownDisplays();

}


// =========================================
// 12. EXPIRED GRANT HISTORY
// =========================================

function renderExpiredGrants() {

    const body =
        document.getElementById("expired-grants");

    body.replaceChildren();

    const expired = temporaryGrants.filter(
        grant => getRemainingTime(grant) === 0
    );

    if (expired.length === 0) {

        const row = document.createElement("tr");

        const cell = createElement(
            "td",
            "empty-state",
            "No expired grants yet."
        );

        cell.colSpan = 5;

        row.appendChild(cell);

        body.appendChild(row);

        return;
    }


    expired.forEach(grant => {

        const row = document.createElement("tr");

        row.append(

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
                grant.action + " · " + grant.object
            ),

            createElement(
                "td",
                "",
                workflowDate(grant.expiresAt)
            )

        );

        const statusCell = document.createElement("td");

        statusCell.appendChild(
            workflowStatusBadge("Expired")
        );

        row.appendChild(statusCell);

        body.appendChild(row);

    });
}


// =========================================
// 13. NOTIFICATION CENTRE
// =========================================

function renderAccessNotifications() {

    const container =
        document.getElementById("access-notifications");

    container.replaceChildren();

    const notifications = workflowAuditEvents.filter(
        event =>

            event.event === "Expiry warning issued" ||

            event.event === "Temporary access expired"

    );


    if (notifications.length === 0) {

        container.appendChild(

            createElement(
                "p",
                "empty-state",
                "No expiry notifications at the moment."
            )

        );

        return;
    }


    notifications.slice(0, 20).forEach(event => {

        const expired =
            event.event === "Temporary access expired";

        const message = expired

            ? "Temporary grant expired for "

            : "Upcoming access expiry for ";


        const item = createElement(
            "div",
            "notification-item" + (expired ? " expired" : "")
        );

        item.append(

            createElement(
                "strong",
                "",
                message +
                workflowEmployeeName(event.employeeId)
            ),

            createElement(
                "p",
                "",
                workflowDatabaseName(event.database) +
                " · " + event.action
            ),

            createElement(
                "p",
                "",
                workflowDate(event.timestamp)
            )

        );

        container.appendChild(item);

    });
}


// =========================================
// 14. LIVE COUNTDOWN
// =========================================

function updateCountdownDisplays() {

    let activeCount = 0;

    let expiredCount = 0;

    let expiringCount = 0;


    temporaryGrants.forEach(grant => {

        const remaining = getRemainingTime(grant);

        if (remaining > 0) {

            activeCount++;

            if (isExpiringSoon(grant)) {
                expiringCount++;
            }

        } else {

            expiredCount++;

        }


        const timer =
            document.getElementById("timer-" + grant.id);

        const progress =
            document.getElementById("progress-" + grant.id);

        const durationMs = Math.max(
            1,
            grant.expiresAt - grant.grantedAt
        );

        const percentage = Math.min(
            100,
            remaining / durationMs * 100
        );


        if (timer) {

            timer.textContent = formatCountdown(remaining);

            timer.classList.toggle(
                "urgent",
                isExpiringSoon(grant)
            );

        }


        if (progress) {

            progress.style.width = percentage + "%";

            progress.classList.toggle(
                "urgent",
                isExpiringSoon(grant)
            );

        }

    });


    document.getElementById(
        "active-grant-count"
    ).textContent = activeCount;


    document.getElementById(
        "expiring-grant-count"
    ).textContent = expiringCount;


    document.getElementById(
        "expired-grant-count"
    ).textContent = expiredCount;

}


// =========================================
// 15. AUTOMATIC EXPIRY AND WARNINGS
// =========================================

function checkTemporaryExpiry() {

    let changed = false;

    let expiredSomething = false;


    temporaryGrants.forEach(grant => {

        const remaining = getRemainingTime(grant);


        // A. Process expired grants exactly once.

        if (remaining === 0 && !grant.expiryRecorded) {

            grant.expiryRecorded = true;

            const stillHasAccess =
                getEffectivePermissions(grant.employeeId)
                    .some(permission =>

                        permission.database === grant.database &&
                        permission.object === grant.object &&
                        permission.action === grant.action

                    );


            recordWorkflowEvent(
                "Temporary access expired",
                "System",
                {
                    grantId: grant.id,
                    employeeId: grant.employeeId,
                    database: grant.database,
                    object: grant.object,
                    action: grant.action,
                    processedAt: Date.now(),
                   remainingAccess: stillHasAccess,
accessType: grant.accessType || "Temporary",
incidentId: grant.incidentId || null
                },
                grant.expiresAt
            );


            showToast(

                stillHasAccess

                    ? workflowEmployeeName(grant.employeeId) +
                      "'s temporary grant expired, but another " +
                      "permission source still provides access."

                    : workflowEmployeeName(grant.employeeId) +
                      "'s temporary access has expired.",

                "warning"

            );

            changed = true;

            expiredSomething = true;

        }


        // B. Issue a warning before the grant expires.

        else if (

            remaining > 0 &&

            remaining <= getWarningThreshold(grant) &&

            !grant.warningSent

        ) {

            grant.warningSent = true;


            recordWorkflowEvent(
                "Expiry warning issued",
                "System",
                {
                    grantId: grant.id,
                    employeeId: grant.employeeId,
                    database: grant.database,
                    object: grant.object,
                    action: grant.action,
                  expiresAt: grant.expiresAt,
accessType: grant.accessType || "Temporary",
incidentId: grant.incidentId || null
                }
            );


            showToast(

                "Access expiring soon: " +

                workflowEmployeeName(grant.employeeId) +

                " — " +

                workflowDatabaseName(grant.database),

                "warning"

            );

            changed = true;

        }

    });


    if (changed) {

        saveWorkflowState();

        renderTemporaryAccess();

        refreshWorkflowDashboard();

    }


    // Recalculate effective permissions after expiry.

    if (expiredSomething) {

        renderExplorer();

    }

}


// =========================================
// 16. UPDATE THE DASHBOARD
// =========================================

function refreshWorkflowDashboard() {

    updateDashboardStats();

    const body = document.querySelector(
        "#dashboard .activity-panel tbody"
    );

    if (!body || workflowAuditEvents.length === 0) {
        return;
    }

    body.replaceChildren();


    workflowAuditEvents.slice(0, 5).forEach(event => {

        const row = document.createElement("tr");

        row.append(

            createElement("td", "", event.event),

            createElement(
                "td",
                "",
                workflowEmployeeName(event.employeeId)
            ),

            createElement(
                "td",
                "",
                workflowDatabaseName(event.database)
            ),

            createElement(
                "td",
                "",
                workflowDate(event.timestamp)
            )

        );

        body.appendChild(row);

    });


    const headers = document.querySelectorAll(
        "#dashboard .activity-panel th"
    );

    if (headers.length === 4) {

        headers[3].textContent = "Time";

    }

}


// =========================================
// 17. INITIALISE THE WORKFLOW
// =========================================

function initialiseWorkflow() {

    // Restore saved requests and grants.

    loadWorkflowState();


    // Add missing metadata to the Step 5 sample grant.

    temporaryGrants.forEach(grant => {

        grant.duration = grant.duration || 45;

        grant.grantedAt = grant.grantedAt ||
            grant.expiresAt - grant.duration * 60 * 1000;

        grant.warningSent = grant.warningSent === true;

        grant.expiryRecorded =
            grant.expiryRecorded === true;

    });


    // Build the request form.

    populateRequestForm();

    renderRequestWorkflow();


    // Check grants that expired while the browser was closed.

    checkTemporaryExpiry();

    renderTemporaryAccess();

    renderExplorer();

    refreshWorkflowDashboard();

    saveWorkflowState();


    // Update countdowns every second.

    setInterval(() => {

        checkTemporaryExpiry();

        updateCountdownDisplays();

    }, 1000);


    // Recheck immediately after returning to the browser tab.

    document.addEventListener("visibilitychange", () => {

        if (!document.hidden) {

            checkTemporaryExpiry();

            updateCountdownDisplays();

        }

    });


    console.log(
        "Access request workflow successfully initialised."
    );

}

initialiseWorkflow();
