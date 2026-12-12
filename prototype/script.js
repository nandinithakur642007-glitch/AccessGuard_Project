
// AccessGuard - Application Navigation

// Select all elements that act as navigation buttons.
const navigationButtons = document.querySelectorAll("[data-page]");

// Select all application pages.
const pages = document.querySelectorAll(".page");

// Select the main sidebar navigation links.
const sidebarLinks = document.querySelectorAll(".nav-link");


// Function to display a selected page.
function showPage(pageId) {

    const targetPage = document.getElementById(pageId);

    // Stop if the requested page does not exist.
    if (!targetPage) {
        return;
    }

    // Hide all application pages.
    pages.forEach(function (page) {
        page.classList.remove("active-page");
    });

    // Remove active styling from the navigation links.
    sidebarLinks.forEach(function (link) {
        link.classList.remove("active");
    });

    // Display the selected page.
    targetPage.classList.add("active-page");

    // Highlight the corresponding navigation link.
    sidebarLinks.forEach(function (link) {

        if (link.dataset.page === pageId) {
            link.classList.add("active");
        }

    });

    // Scroll to the top of the selected page.
    window.scrollTo(0, 0);
}


// Add click events to navigation buttons.
navigationButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const pageId = button.dataset.page;

        showPage(pageId);

    });

});


console.log("AccessGuard successfully loaded.");

// =========================================
// STEP 5 - ACCESS EXPLORER
// =========================================


// 1. EXPLAIN SQL PERMISSIONS IN PLAIN LANGUAGE

const permissionDescriptions = {
    SELECT: "Read existing records",
    INSERT: "Add new records",
    UPDATE: "Modify existing records",
    DELETE: "Remove existing records",
    MANAGE: "Manage access permissions",
    ALL: "Full access in the simulated model"
};


// 2. FIND DATABASE AND ACCOUNT INFORMATION

function getDatabase(databaseId) {
    return databases.find(db => db.id === databaseId);
}

function getEmployee(employeeId) {
    return employees.find(emp => emp.id === employeeId);
}


// 3. CALCULATE EFFECTIVE PERMISSIONS

function getEffectivePermissions(employeeId) {

    const employee = getEmployee(employeeId);

// Disabled accounts cannot exercise their permissions.
if (!employee || employee.disabled === true) {
    return [];
}

    const permissionMap = new Map();


    // Collect each permission and all its sources.

    function addPermission(permission, source, path) {

        // Expand ALL into the actions used in this prototype.

        const actions = permission.action === "ALL"
            ? ["SELECT", "INSERT", "UPDATE", "DELETE", "MANAGE"]
            : [permission.action];

        actions.forEach(action => {

            const key = [
                permission.database,
                permission.object,
                action
            ].join("|");

            if (!permissionMap.has(key)) {

                permissionMap.set(key, {
                    database: permission.database,
                    object: permission.object,
                    action: action,
                    sources: []
                });

            }

            permissionMap.get(key).sources.push({
                type: source,
                path: path
            });

        });
    }


    // Follow inherited roles recursively.

    function collectRolePermissions(
        roleName,
        path,
        visitedRoles = []
    ) {

        // Prevent infinite loops in circular role relationships.

        if (visitedRoles.includes(roleName)) {
            return;
        }

        const role = roles[roleName];

        if (!role) {
            return;
        }

        const currentPath = [...path, roleName];

        const currentVisited = [
            ...visitedRoles,
            roleName
        ];

        role.permissions.forEach(permission => {

            addPermission(
                permission,
                "Role",
                currentPath
            );

        });

        role.inherits.forEach(inheritedRole => {

            collectRolePermissions(
                inheritedRole,
                currentPath,
                currentVisited
            );

        });
    }


    // A. Direct permissions

    employee.directPermissions.forEach(permission => {

        addPermission(
            permission,
            "Direct",
            [employee.name, "Direct grant"]
        );

    });


    // B. Permissions from assigned roles

    employee.roles.forEach(roleName => {

        collectRolePermissions(
            roleName,
            [employee.name]
        );

    });


    // C. Permissions inherited through groups

    employee.groups.forEach(groupName => {

        const group = groups[groupName];

        if (!group) {
            return;
        }

        group.roles.forEach(roleName => {

            collectRolePermissions(
                roleName,
                [employee.name, groupName]
            );

        });
    });


    // D. Active temporary permissions

    
// D. Active temporary and emergency permissions

temporaryGrants
    .filter(grant =>
        grant.employeeId === employeeId &&
        grant.expiresAt > Date.now()
    )
    .forEach(grant => {

        const emergency =
            grant.accessType === "Emergency";

        const source = emergency
            ? "Emergency"
            : "Temporary";

        const path = emergency

            ? [
                employee.name,
                "Break-glass policy",
                "Incident: " + grant.incidentId
            ]

            : [
                employee.name,
                "Temporary grant",
                "Approved by " + grant.approvedBy
            ];

        addPermission(
            grant,
            source,
            path
        );

    });


    return Array.from(permissionMap.values());
}


// 4. FIND ALL ACCOUNTS WITH ACCESS TO A DATABASE

function getDatabaseAccess(databaseId) {

    const results = [];

    employees.forEach(employee => {

        const permissions =
            getEffectivePermissions(employee.id);

        permissions
            .filter(permission =>
                permission.database === databaseId
            )
            .forEach(permission => {

                results.push({
                    employee: employee,
                    ...permission
                });

            });

    });

    return results;
}


// 5. CONNECT JAVASCRIPT TO HTML ELEMENTS

const employeeViewButton =
    document.getElementById("employee-view");

const databaseViewButton =
    document.getElementById("database-view");

const explorerSelect =
    document.getElementById("explorer-select");

const explorerLabel =
    document.getElementById("explorer-label");

const explorerSummary =
    document.getElementById("explorer-summary");

const permissionsBody =
    document.getElementById("permissions-body");

const entityColumn =
    document.getElementById("entity-column");

const tracePanel =
    document.getElementById("permission-trace");

const traceContent =
    document.getElementById("trace-content");

const coverageWarning =
    document.getElementById("coverage-warning");

let explorerMode = "employee";


// Helper function for safely displaying text.

function createElement(tag, className, value) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (value !== undefined) {
        element.textContent = value;
    }

    return element;
}


// 6. POPULATE THE DROPDOWN MENU

function populateExplorer() {

    explorerSelect.replaceChildren();

    if (explorerMode === "employee") {

        explorerLabel.textContent = "Select an account";

        entityColumn.textContent = "Database";

        employees.forEach(employee => {

            const option = document.createElement("option");

            option.value = employee.id;

            option.textContent =
                employee.name + " — " + employee.position;

            explorerSelect.appendChild(option);

        });

    } else {

        explorerLabel.textContent = "Select a database";

        entityColumn.textContent = "Account";

        databases.forEach(database => {

            const option = document.createElement("option");

            option.value = database.id;

            option.textContent =
                database.name + " — " + database.engine;

            explorerSelect.appendChild(option);

        });

    }

    renderExplorer();
}


// 7. SWITCH BETWEEN ACCOUNT AND DATABASE VIEWS

function switchExplorerMode(mode) {

    explorerMode = mode;

    employeeViewButton.classList.toggle(
        "selected",
        mode === "employee"
    );

    databaseViewButton.classList.toggle(
        "selected",
        mode === "database"
    );

    populateExplorer();
}


// 8. DISPLAY THE SELECTED ACCOUNT OR DATABASE

function renderSummary(name, subtitle, count, details) {

    explorerSummary.replaceChildren();

    const layout = createElement("div", "summary-layout");

    const profile = createElement("div", "summary-profile");

    const icon = createElement(
        "div",
        "profile-icon",
        name.substring(0, 2).toUpperCase()
    );

    const profileInfo = createElement("div");

    profileInfo.append(
        createElement("h2", "", name),
        createElement("p", "muted", subtitle)
    );

    profile.append(icon, profileInfo);

    const countBox =
        createElement("div", "permission-count");

    countBox.append(
        createElement("strong", "", count),
        createElement("span", "muted", "Known permissions")
    );

    layout.append(profile, countBox);

    explorerSummary.append(
        layout,
        createElement("div", "role-list", details)
    );
}


// 9. CREATE A PERMISSION TABLE ROW

function addPermissionRow(entityName, employee, permission) {

    const row = document.createElement("tr");

    const database = getDatabase(permission.database);

    row.append(
        createElement("td", "", entityName),
        createElement("td", "", permission.object)
    );

    // Permission badge

    const permissionCell = document.createElement("td");

    permissionCell.appendChild(
        createElement(
            "span",
            "permission-badge",
            permission.action
        )
    );

    row.appendChild(permissionCell);

    // Plain-language explanation

    row.appendChild(
        createElement(
            "td",
            "",
            permissionDescriptions[permission.action]
            || permission.action
        )
    );

    // Permission sources

    const sourceCell = document.createElement("td");

    const sourceTypes = [
        ...new Set(
            permission.sources.map(source => source.type)
        )
    ];

    sourceTypes.forEach(type => {

        const badge = createElement(
            "span",
            "badge source-" + type.toLowerCase(),
            type
        );

        badge.style.marginRight = "4px";

        sourceCell.appendChild(badge);

    });

    row.appendChild(sourceCell);

    // Permission Trace button

    const actionCell = document.createElement("td");

    const traceButton = createElement(
        "button",
        "trace-button",
        "Trace Access"
    );

    traceButton.addEventListener("click", function () {

        showPermissionTrace(
            employee,
            database,
            permission
        );

    });

    actionCell.appendChild(traceButton);

    row.appendChild(actionCell);

    permissionsBody.appendChild(row);
}


// 10. RENDER THE ACCESS EXPLORER

function renderExplorer() {

    permissionsBody.replaceChildren();

    tracePanel.hidden = true;

    coverageWarning.hidden = true;

    let rowCount = 0;


    if (explorerMode === "employee") {

        const employee =
            getEmployee(explorerSelect.value);

        if (!employee) {
            return;
        }

        const permissions =
            getEffectivePermissions(employee.id);

        const roleText = employee.roles.join(", ") || "None";

        const groupText = employee.groups.join(", ") || "None";

      renderSummary(
    employee.name,
    employee.position + " · " + employee.department,
    permissions.length,
    "Account status: " +
    (employee.disabled ? "Disabled" : "Active") +
    " | Assigned roles: " + roleText +
    " | Groups: " + groupText
);

        permissions.forEach(permission => {

            const database =
                getDatabase(permission.database);

            addPermissionRow(
                database.name,
                employee,
                permission
            );

            rowCount++;

        });

        // Partial database coverage may hide additional grants.

        if (databases.some(db => db.coverage !== "Verified")) {

            coverageWarning.hidden = false;

            coverageWarning.textContent =
                "Incomplete visibility: Some databases are " +
                "not fully catalogued. Additional permissions " +
                "may exist beyond those shown here.";

        }

    } else {

        const database =
            getDatabase(explorerSelect.value);

        if (!database) {
            return;
        }

        const permissions =
            getDatabaseAccess(database.id);

        const accountCount = new Set(
            permissions.map(p => p.employee.id)
        ).size;

        renderSummary(
            database.name,
            database.engine + " · " + database.description,
            permissions.length,
            "Known accounts with access: " + accountCount +
            " | Coverage: " + database.coverage
        );

        permissions.forEach(permission => {

            addPermissionRow(
                permission.employee.name,
                permission.employee,
                permission
            );

            rowCount++;

        });

        if (database.coverage !== "Verified") {

            coverageWarning.hidden = false;

            coverageWarning.textContent =
                "Partial coverage: This database has not been " +
                "fully catalogued. Other accounts or " +
                "permissions may exist.";

        }

    }


    if (rowCount === 0) {

        const row = document.createElement("tr");

        const cell = createElement(
            "td",
            "empty-state",
            coverageWarning.hidden
                ? "No effective permissions found."
                : "No known permissions found. Full access is unknown."
        );

        cell.colSpan = 6;

        row.appendChild(cell);

        permissionsBody.appendChild(row);

    }
}


// 11. DISPLAY THE PERMISSION TRACE

function showPermissionTrace(
    employee,
    database,
    permission
) {

    traceContent.replaceChildren();

    const description = createElement(
        "p",
        "trace-description",
        employee.name + " has " +
        permission.action + " permission on " +
        database.name + "." + permission.object + "."
    );

    traceContent.appendChild(description);


    // Display every path that provides this permission.

    permission.sources.forEach(source => {

        const pathContainer = createElement(
            "div",
            "trace-path"
        );

        const fullPath = [
            ...source.path,
            database.name + "." + permission.object,
            permission.action
        ];

        fullPath.forEach(function (node, index) {

            pathContainer.appendChild(
                createElement("span", "trace-node", node)
            );

            if (index < fullPath.length - 1) {

                pathContainer.appendChild(
                    createElement("span", "trace-arrow", "→")
                );

            }

        });

        traceContent.appendChild(pathContainer);

    });


    if (permission.sources.length > 1) {

        traceContent.appendChild(
            createElement(
                "p",
                "coverage-warning",
                "This permission comes from multiple sources. " +
                "Removing one grant may not remove effective access."
            )
        );

    }

    tracePanel.hidden = false;

    tracePanel.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


// 12. UPDATE DASHBOARD STATISTICS

function updateDashboardStats() {

    const stats = document.querySelectorAll(".stat-card h2");

    if (stats.length < 4) {
        return;
    }

    stats[0].textContent = employees.filter(
        employee => employee.type === "Employee"
    ).length;

    stats[1].textContent = databases.length;

    stats[2].textContent = accessRequests.filter(
        request => request.status === "Pending"
    ).length;

    stats[3].textContent = risks.filter(
        risk => risk.status === "Open"
    ).length;
}


// 13. CONNECT BUTTONS TO FUNCTIONS

employeeViewButton.addEventListener("click", function () {

    switchExplorerMode("employee");

});

databaseViewButton.addEventListener("click", function () {

    switchExplorerMode("database");

});

explorerSelect.addEventListener("change", renderExplorer);

document.getElementById("close-trace")
    .addEventListener("click", function () {

        tracePanel.hidden = true;

    });

document.querySelectorAll('[data-page="explorer"]')
    .forEach(button => {

        button.addEventListener("click", renderExplorer);

    });


// 14. INITIALISE THE ACCESS EXPLORER

populateExplorer();

updateDashboardStats();

console.log("Access Explorer successfully initialised.");
