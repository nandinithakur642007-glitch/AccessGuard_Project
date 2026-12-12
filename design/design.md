# AccessGuard — System Design

## 1. Design Objective

AccessGuard is designed as a centralised database access governance platform that balances security, usability, operational efficiency and accountability.

## 2. Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage

The prototype will use simulated data without requiring a backend server or live database connection.

## 3. Application Modules

1. Dashboard
2. Access Explorer
3. Access Requests
4. Temporary Access
5. Risk Centre
6. Audit Trail
7. Emergency Access

## 4. User Interface Design

The application will use a professional enterprise dashboard layout with a persistent sidebar, clear navigation, accessible typography and consistent visual indicators.

The primary colour palette will consist of navy blue, white, slate grey and blue. Green, amber and red will indicate relevant access and risk statuses alongside descriptive text.

## 5. User Journeys

### Access Request

Submit request → Review → Approve or reject → Grant access if approved → Record decision.

### Temporary Access

Request access → Approve duration → Activate permission → Notify user before expiry → Automatically expire permission → Record expiry.

### Access Exploration

Select employee or database → Display effective permissions → Examine permission sources and inheritance paths.

### Risk Resolution

Identify risk → Investigate permission source → Review access requirements → Modify or revoke unnecessary permissions → Recalculate effective access → Record resolution.

### Emergency Access

Verify responder eligibility → Record incident and justification → Grant short-lived access → Notify administrator → Expire access → Conduct post-incident review.

## 6. Distinctive Features

- Permission Trace for explaining inherited and direct access.
- Plain-language explanations of database privileges.
- Time-limited access with expiry countdowns.
- Risk investigation and resolution workflows.
- Understandable audit records.
- Visibility indicators for incomplete database cataloguing.

## 7. Design Decisions and Assumptions

- The application represents the fictional organisation Northstar Retail.
- All employee and database information is simulated.
- A simplified additive permission model will be used to demonstrate effective access.
- Actual database engines may differ in their role inheritance, privilege evaluation and denial mechanisms.
- A production system would require database-specific connectors and permission evaluation.
- Unknown permissions will not be represented as confirmed absence of access.
- User roles and access-management actions will be simulated for demonstration.
- LocalStorage will be used for prototype persistence, not as a secure production audit mechanism.
- Emergency access will be limited to predefined authorised responders.

## 8. Prototype Limitations

The prototype does not implement real database authentication, authorisation, permission enforcement or tamper-resistant audit storage. It demonstrates the intended system interactions and governance workflows using fictional data.