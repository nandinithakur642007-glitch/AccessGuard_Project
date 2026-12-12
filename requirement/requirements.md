# AccessGuard — System Requirements

## 1. Project Overview

AccessGuard is a database access governance system designed to help organisations monitor, manage and control access across their database estate.

The system aims to make database access visible, secure, manageable and auditable while allowing employees to obtain the permissions they need to perform their work.

## 2. Problem Statement

Organisations often struggle to track who has access to their databases and what permissions they hold.

Access may accumulate over time because temporary permissions are not removed, employees change roles without having old permissions revoked, inactive service accounts remain active, and shared credentials are used.

This creates security risks and makes compliance audits difficult.

AccessGuard aims to address these problems through centralised visibility, controlled access requests, temporary permissions and understandable audit records.

## 3. Target Users

1. **Requester:** An employee who needs access to a database or database resource.
2. **Approver:** A manager or database administrator who reviews and approves or rejects access requests.
3. **Auditor:** A person who examines access records and verifies that access is properly managed.

## 4. Functional Requirements

### FR1 — Access Visibility
- Display users and their database access.
- Display databases and the users who can access them.
- Show effective permissions, including inherited permissions through roles and groups.

### FR2 — Access Request and Approval
- Allow employees to submit access requests.
- Allow approvers to review requests.
- Allow requests to be approved or rejected.
- Record decisions and relevant details.

### FR3 — Temporary Access
- Allow access to be granted for a limited duration.
- Display the access expiry date and time.
- Notify users when access is approaching expiry.
- Show what happens when access expires, including removal of the temporary permission.

### FR4 — Risk Identification
- Highlight potentially risky access.
- Identify dormant accounts, excessive permissions and shared credentials.
- Allow users to investigate and resolve identified risks.

### FR5 — Audit Trail
- Record who received access.
- Record what permissions were granted.
- Record who approved or granted access.
- Record when the action occurred.
- Present records in a format understandable to non-technical auditors.

### FR6 — Additional Access Management
- Consider employee role changes and departures.
- Support emergency access while maintaining an audit record.
- Explain permission sets in plain language.

## 5. Non-Functional Requirements

- The interface should be easy to understand and navigate.
- Important access information should be clearly presented.
- The system should support secure access management.
- Audit records should be understandable and traceable.
- The design should consider differences between database engines.

## 6. Project Constraints

- The project will demonstrate an interactive prototype rather than a production-ready security system.
- Fake data and simulated responses may be used.
- Real database permission management is not required.
- The prototype should demonstrate the required workflows within the available development time.

## 7. Initial Assumptions

- The prototype represents a fictional organisation.
- Sample employees, databases and permissions will be used.
- Access requests and approvals will be simulated.
- Temporary access expiry will be demonstrated through predefined sample states or interactions.
- The prototype will initially use a simplified permission model to explain effective access.

## 8. Success Criteria

The prototype will be considered successful if a user can:

1. Explore database access from both a person and a database perspective.
2. Understand what permissions a user effectively has.
3. Submit and review an access request.
4. See how temporary access is granted and expires.
5. Identify and investigate risky access.
6. Understand the audit history of access decisions.