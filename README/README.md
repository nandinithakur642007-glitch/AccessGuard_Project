# AccessGuard_Project

> **AccessGuard — Database Access Governance Platform**

AccessGuard is an interactive front-end prototype that demonstrates how an organisation can understand, request, approve, time-limit, review and audit access to its databases.

The project is designed around a fictional organisation, **Northstar Retail**. It uses simulated employees, databases, roles and permissions. The prototype runs in a web browser and stores workflow changes in browser `localStorage`; it does not connect to or control a real database.

---

## Table of contents

- [1. Project overview](#1-project-overview)
- [2. Problem statement](#2-problem-statement)
- [3. Objectives](#3-objectives)
- [4. Main features](#4-main-features)
- [5. Technology stack](#5-technology-stack)
- [6. Project structure](#6-project-structure)
- [7. Application modules](#7-application-modules)
- [8. How access is calculated](#8-how-access-is-calculated)
- [9. Sample organisation and data](#9-sample-organisation-and-data)
- [10. Workflows](#10-workflows)
- [11. Installation and execution](#11-installation-and-execution)
- [12. How to use the application](#12-how-to-use-the-application)
- [13. Browser storage](#13-browser-storage)
- [14. Security model and limitations](#14-security-model-and-limitations)
- [15. Future improvements](#15-future-improvements)
- [16. Requirements and design documents](#16-requirements-and-design-documents)
- [17. Author and project information](#17-author-and-project-information)

---

## 1. Project overview

Organisations may have many employees, service accounts, shared accounts, databases and permission levels. Over time, it can become difficult to determine who has access to which database resources, why that access exists, whether it is still required, and when it should end.

**AccessGuard** brings the demonstration of these access-governance activities into one dashboard. It provides visibility into effective permissions and illustrates controlled access workflows, risk investigation, emergency access and audit reporting.

The prototype has seven application areas:

1. Dashboard
2. Access Explorer
3. Access Requests
4. Temporary Access
5. Risk Centre
6. Audit Trail
7. Emergency Access

## 2. Problem statement

Organisations can face access-management problems such as:

- Employees retaining permissions after changing roles or departments.
- Temporary permissions not being removed when they are no longer needed.
- Dormant service accounts remaining enabled.
- Multiple people using shared credentials.
- Employees having broader permissions than their work requires.
- Difficulty tracing whether a permission came from a direct grant, a role, a group or a temporary grant.
- Difficulty reviewing and explaining historical access decisions.

These conditions can increase security risk and make access reviews and compliance audits more difficult.

AccessGuard demonstrates a centralised way to explore access, submit and review requests, time-limit temporary permissions, investigate risks and maintain understandable activity records.

## 3. Objectives

- Make database access easier to understand from both employee and database perspectives.
- Explain effective permissions and their sources.
- Demonstrate an access-request and approval process.
- Demonstrate temporary permissions with expiry and countdown behaviour.
- Highlight potentially risky accounts and permissions.
- Record governance actions in an audit-style history.
- Demonstrate controlled, short-lived emergency access with a post-incident review.

## 4. Main features

| Feature | Description |
|---|---|
| Central dashboard | Summarises employees, databases, pending requests and access risks. |
| Access Explorer | Shows permissions for a selected account or all accounts with access to a selected database. |
| Permission Trace | Explains whether access is direct, role-based, group-inherited, temporary or emergency access. |
| Plain-language permissions | Explains actions such as `SELECT`, `INSERT`, `UPDATE`, `DELETE` and `MANAGE`. |
| Access requests | Allows a requester to submit a request and an administrator to approve or reject it. |
| Temporary access | Demonstrates time-limited grants, remaining-time countdowns, expiry warnings and expiry history. |
| Risk Centre | Lists sample risks, supports investigation and demonstrates resolution actions. |
| Audit Trail | Displays governance events with filtering and CSV export. |
| Emergency Access | Demonstrates an authorised-responder policy, incident reference, short duration, notifications and post-incident review. |
| Local persistence | Saves supported workflow changes in browser `localStorage`. |

## 5. Technology stack

- **HTML5** — application structure and page content.
- **CSS3** — layout, styling, responsive presentation and status indicators.
- **Vanilla JavaScript** — navigation, permission calculations, workflows and dynamic rendering.
- **Browser LocalStorage** — persistence for prototype workflow state.

There is no application server, package manager, Python runtime or live database connection required by the supplied front-end prototype.

## 6. Project structure

Keep the files together in the same project folder:

```text
AccessGuard_Project/
│
├── index.html          # Main application interface and seven page sections
├── style.css           # Application layout, theme and responsive styling
├── data.js             # Simulated databases, roles, groups, employees and sample records
├── script.js           # Navigation and Access Explorer / permission-tracing logic
├── workflow.js         # Requests, approvals, temporary access, countdowns and persistence
├── governance.js       # Risk Centre, investigation, audit trail and CSV export
├── emergency.js        # Emergency break-glass access and post-incident review
│
├── README.md           # Project documentation
├── requirements.md     # Functional and non-functional project requirements
├── design.md           # System design, modules, journeys and design assumptions
└── sample-data.md      # Fictional organisation and sample-data explanation
```

### JavaScript loading order

The scripts are included at the end of `index.html` in this order:

1. `data.js`
2. `script.js`
3. `workflow.js`
4. `governance.js`
5. `emergency.js`

This order is important. The later modules use shared arrays and helper functions established by the earlier scripts. Do not rename these files or change their loading order unless you also update the references and dependencies.

## 7. Application modules

### 7.1 Dashboard

The landing page gives an overview of the simulated environment, including employee and database totals, pending requests, security alerts, database inventory coverage and recent activity.

### 7.2 Access Explorer

The Access Explorer has two perspectives:

- **Account view:** select an employee or account to inspect their effective permissions.
- **Database view:** select a database to see which accounts have permissions in it.

The permission trace presents the source and inheritance path for each permission. The prototype expands the `ALL` permission into the actions represented by its simplified permission model.

### 7.3 Access Requests

An employee can submit an access request by selecting the relevant account, database, object and permission, providing a duration and entering a reason.

The workflow demonstrates a pending approval queue. The administrator can approve or reject a request. Decisions are recorded in the workflow history, and approved requests can create temporary access grants according to the application logic.

### 7.4 Temporary Access

This module displays temporary grants and their remaining time. It demonstrates expiry warnings, automatic expiry handling, active-grant views and expired-grant history.

The sample data includes an initial demonstration grant for Rohan on `CustomerDB.customers`, configured to expire 45 minutes after the application data is first loaded in a fresh session.

### 7.5 Risk Centre

The Risk Centre presents sample access risks and allows an administrator to investigate them. The supplied sample risks include:

- Excessive permissions for Aisha.
- A dormant service account named `legacy_service`.
- Shared credentials for `support_shared`.

The resolution workflow demonstrates changes such as removing an unnecessary direct permission or disabling an account, then recording the resolution.

### 7.6 Audit Trail

The Audit Trail displays recorded governance events in a readable format. Users can search and filter the event list, filter by database and export the displayed audit records as a CSV file.

The audit history is a prototype record of application actions. It is not a tamper-proof compliance log.

### 7.7 Emergency Access

The Emergency Access module demonstrates a break-glass process for exceptional incidents.

The supplied policy defines:

- Authorised responders: Aisha (`EMP001`) and Neha (`EMP005`).
- Allowed actions: `SELECT`, `UPDATE` and `INSERT`.
- Allowed durations: 1, 5, 15 or 30 minutes.
- Maximum duration: 30 minutes.
- Post-incident reviewer: Meera.

The form checks responder eligibility, incident reference, database/object scope, action, duration, reason and confirmation. It also checks for duplicate active grants and warns when database inventory coverage is incomplete. Emergency grants are time-limited and appear in the emergency access history and review workflow.

## 8. How access is calculated

The Access Explorer calculates effective permissions using the simplified additive model implemented in the prototype.

Permissions can come from:

1. **Direct permissions** assigned to an account.
2. **Assigned roles**, including permissions inherited from other roles.
3. **Groups**, where a group supplies one or more roles.
4. **Active temporary grants**.
5. **Active emergency grants**.

The permission calculation tracks the source path so that the interface can explain why a permission appears. It also avoids revisiting a role already encountered during recursive role inheritance.

Disabled accounts return no effective permissions in the prototype.

> **Important:** Real database platforms have engine-specific rules for role inheritance, ownership, grants, denials and object-level privileges. AccessGuard uses a simplified demonstration model and should not be treated as a universal database permission evaluator.

## 9. Sample organisation and data

The prototype represents **Northstar Retail**, a fictional e-commerce and retail organisation.

### Databases

| Database ID | Database | Engine | Purpose | Inventory coverage |
|---|---|---|---|---|
| DB001 | CustomerDB | PostgreSQL | Customer information | Verified |
| DB002 | OrdersDB | MySQL | Orders and payment status | Verified |
| DB003 | AnalyticsDB | SQL Server | Business and sales analytics | Partial |

### Accounts

The sample includes five employee accounts:

- Aisha — Engineering, Software Developer.
- Rohan — Analytics, Data Analyst.
- Meera — IT, Database Administrator.
- Kabir — Support, Customer Support Agent.
- Neha — Engineering, Engineering Manager.

It also includes a dormant service account (`legacy_service`) and a shared account (`support_shared`).

### Roles and groups

The sample role model includes `ReadOnly`, `Developer`, `Analyst`, `Support` and `DBA`. The `Developer` and `Support` roles inherit `ReadOnly`. The `SupportTeam` group assigns the `Support` role.

The sample demonstrates direct permissions alongside role- and group-inherited permissions.

All organisation names, accounts, permissions and records in the prototype are fictional demonstration data.

## 10. Workflows

### Normal access request

1. An employee submits a request with the required database, object, permission, duration and reason.
2. An approver reviews the request.
3. The approver approves or rejects it.
4. The application records the decision.
5. An approved request can result in a time-limited grant, as implemented in the workflow.

### Temporary access

1. Access is requested.
2. The grant is approved for a defined duration.
3. The application displays the active grant and countdown.
4. The application demonstrates an expiry warning.
5. The grant becomes expired when its expiry time is reached.
6. The expiry is reflected in the relevant history and audit-style records.

### Risk investigation

1. The administrator selects a risk.
2. The application displays the affected account and relevant effective permissions.
3. The administrator reviews the permission source and recommended action.
4. The administrator resolves the issue using the available prototype action.
5. The application records the resolution.

### Emergency access

1. An authorised responder selects an incident and the required database access.
2. The application validates the responder and request details.
3. The responder confirms the exceptional access request.
4. The application creates a short-lived emergency grant and records the event.
5. The administrator is shown the emergency activity for review.
6. A post-incident review can be completed and recorded.

## 11. Installation and execution

### Requirements

- A modern web browser (for example, Chrome, Edge or Firefox).
- All project files in one folder.
- No database server or external package installation is required for this prototype.

### Option A — Open the HTML file

1. Download or copy the complete `AccessGuard_Project` folder to your computer.
2. Confirm that all seven application files are in the same folder.
3. Open `index.html` in your browser.
4. Use the sidebar to move between the seven application modules.

### Option B — Run with Visual Studio Code Live Server

1. Open Visual Studio Code.
2. Select **File → Open Folder** and choose `AccessGuard_Project`.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html`.
5. Select **Open with Live Server**.
6. The application opens in your browser.

If the page is blank or a module does not work, open the browser Developer Tools (`F12`) and check the **Console** tab for missing-file or JavaScript errors. Check that the filenames and script order in `index.html` match the project structure above.

## 12. How to use the application

1. Open the Dashboard to review the sample organisation.
2. Open **Access Explorer** and switch between account and database views.
3. Select an account or database and inspect the permission list and trace.
4. Open **Access Requests** and submit a sample request.
5. Review the request in the approval area and approve or reject it.
6. Open **Temporary Access** to inspect active grants, countdowns and expiry history.
7. Open **Risk Centre** to investigate and resolve a sample risk.
8. Open **Audit Trail** to search, filter and export activity.
9. Open **Emergency Access** to explore the break-glass form and review process. Use only the predefined authorised responders and allowed values in the sample policy.

Because the prototype uses browser storage, actions performed in one browser profile do not automatically appear in another browser or device.

## 13. Browser storage

The workflow module uses the LocalStorage key:

```text
accessguard_workflow_v1
```

It saves workflow state such as access requests, temporary grants, audit events, risk status and selected account changes. The initial sample data is supplied by `data.js`; saved workflow state may be restored when the application is reopened in the same browser profile.

To reset the prototype to its original sample state, clear the site's browser LocalStorage for the origin used to run the project, then reload the page. This removes the saved prototype workflow state for that browser origin.

Do not use browser LocalStorage as secure storage for real access-control data, secrets or authoritative audit records.

## 14. Security model and limitations

**AccessGuard_Project is an educational and demonstration prototype, not a production security product.**

The supplied implementation:

- Uses fictional, hard-coded sample data.
- Runs its application logic in the browser.
- Uses LocalStorage for prototype persistence.
- Does not authenticate real users.
- Does not connect to PostgreSQL, MySQL, SQL Server or another live database.
- Does not enforce permissions on database queries or resources.
- Does not provide server-side authorisation or a trusted approval boundary.
- Does not provide tamper-resistant audit storage.
- Uses a simplified additive permission model that may not match a real database engine.
- Cannot guarantee that a browser countdown or client-side expiry revokes access in an external system, because no external system is connected.

The emergency-access policy and approval actions are simulated in the front end. They are not a substitute for verified identity, server-side policy enforcement, privileged-access controls or an incident-response process.

Never enter real credentials, confidential customer data or production secrets into this prototype.

## 15. Future improvements

Possible next stages for a production-oriented version include:

- Add a backend API and a server-side database.
- Implement secure authentication and role-based application authorisation.
- Connect to database-specific permission discovery and enforcement APIs.
- Reconcile actual database grants with the central access inventory.
- Enforce approvals and expiry on the server, not only in the browser.
- Store audit events in an append-only or tamper-evident system.
- Add notifications through approved email or messaging services.
- Add employee lifecycle integration for joiners, movers and leavers.
- Add automated access reviews and configurable risk policies.
- Add tests for permission inheritance, request approvals, expiry and emergency workflows.
- Add deployment, monitoring, backup and recovery procedures.

## 16. Requirements and design documents

The repository includes supporting project documents:

- **`requirements.md`** — project overview, problem statement, target users, functional and non-functional requirements, constraints and success criteria.
- **`design.md`** — system objective, technology stack, application modules, user journeys, design decisions, assumptions and prototype limitations.
- **`sample-data.md`** — fictional organisation, database inventory, sample accounts, roles, risks and workflow examples.

These documents describe the intended scope and assumptions of the prototype.

## 17. Author and project information

- **Project name:** AccessGuard_Project
- **Application name:** AccessGuard
- **Project category:** Database Access Governance
- **Implementation:** HTML, CSS and Vanilla JavaScript
- **Application type:** Browser-based interactive prototype
- **Sample organisation:** Northstar Retail (fictional)

---

*AccessGuard demonstrates how database access governance can be made more visible, understandable and reviewable through a centralised interface.*
