# AccessGuard — Sample Organisation and Data

## 1. Organisation

**Name:** Northstar Retail

**Industry:** E-commerce and retail

**Description:** A fictional retail organisation that manages customer information, order records and business analytics across multiple databases.

## 2. Database Estate

| Database | Purpose |
|---|---|
| CustomerDB | Stores customer information |
| OrdersDB | Stores order records and payment status |
| AnalyticsDB | Stores sales reports and business insights |

## 3. Sample Employees

| Employee | Department | Job Role |
|---|---|---|
| Aisha | Engineering | Software Developer |
| Rohan | Analytics | Data Analyst |
| Meera | IT | Database Administrator |
| Kabir | Support | Customer Support Agent |
| Neha | Engineering | Engineering Manager |

## 4. Sample Roles and Permissions

| Role | Database | Permission |
|---|---|---|
| Developer | CustomerDB | Read |
| Developer | OrdersDB | Read |
| Analyst | AnalyticsDB | Read |
| Support | CustomerDB | Read |
| DBA | All databases | Manage |

### Role Inheritance Example

Aisha is assigned the Developer role.

Developer inherits ReadOnly permissions.

ReadOnly provides read access to CustomerDB.

Therefore, Aisha has effective read access to CustomerDB through role inheritance.

Aisha also has direct read access to AnalyticsDB.

Her effective permissions must include both inherited and direct access.

## 5. Sample Access Risks

1. An employee retains access after changing departments.
2. An inactive account still has database permissions.
3. An employee has broader permissions than required.
4. Multiple employees use shared credentials.
5. Temporary access remains active beyond its intended duration.

## 6. Sample Workflows

### Workflow A — Normal Access Request
1. Employee submits a request.
2. Approver reviews the requested database and permissions.
3. Approver approves or rejects the request.
4. The decision is recorded in the audit trail.

### Workflow B — Temporary Access
1. Employee requests temporary access.
2. Approver grants access for a defined duration.
3. Employee receives an expiry notification.
4. Temporary access expires automatically.
5. The expiry is recorded in the audit trail.

### Workflow C — Risk Investigation
1. AccessGuard identifies a potentially risky account or permission.
2. Administrator investigates the issue.
3. Administrator decides whether access should be modified or revoked.
4. The resolution is recorded.

### Workflow D — Emergency Access
1. An authorised employee requests emergency access.
2. The system records the reason and identity.
3. Emergency access is granted under controlled conditions.
4. The access and subsequent review are recorded.

## 7. Design Assumptions

- Northstar Retail is a fictional organisation.
- All sample employees and databases are fictional.
- The prototype uses simulated data.
- Permission inheritance is demonstrated using a simplified role hierarchy.
- Actual database permission management is outside the prototype's scope.