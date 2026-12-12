
// =========================================
// ACCESSGUARD - SIMULATED DATA
// =========================================

// 1. DATABASE INVENTORY

const databases = [
    {
        id: "DB001",
        name: "CustomerDB",
        engine: "PostgreSQL",
        description: "Customer information",
        coverage: "Verified",
        objects: ["customers"]
    },
    {
        id: "DB002",
        name: "OrdersDB",
        engine: "MySQL",
        description: "Orders and payment status",
        coverage: "Verified",
        objects: ["orders"]
    },
    {
        id: "DB003",
        name: "AnalyticsDB",
        engine: "SQL Server",
        description: "Business and sales analytics",
        coverage: "Partial",
        objects: ["sales_reports"]
    }
];


// 2. DATABASE ROLES

const roles = {
    ReadOnly: {
        inherits: [],
        permissions: [
            {
                database: "DB001",
                object: "customers",
                action: "SELECT"
            }
        ]
    },

    Developer: {
        inherits: ["ReadOnly"],
        permissions: [
            {
                database: "DB002",
                object: "orders",
                action: "SELECT"
            }
        ]
    },

    Analyst: {
        inherits: [],
        permissions: [
            {
                database: "DB003",
                object: "sales_reports",
                action: "SELECT"
            }
        ]
    },

    Support: {
        inherits: ["ReadOnly"],
        permissions: []
    },

    DBA: {
        inherits: [],
        permissions: databases.flatMap(db =>
            db.objects.map(object => ({
                database: db.id,
                object: object,
                action: "ALL"
            }))
        )
    }
};


// 3. USER GROUPS

const groups = {
    SupportTeam: {
        roles: ["Support"]
    }
};


// 4. EMPLOYEES AND ACCOUNTS

const employees = [
    {
        id: "EMP001",
        name: "Aisha",
        department: "Engineering",
        position: "Software Developer",
        type: "Employee",
        roles: ["Developer"],
        groups: [],
        directPermissions: [
            {
                database: "DB003",
                object: "sales_reports",
                action: "SELECT"
            }
        ]
    },

    {
        id: "EMP002",
        name: "Rohan",
        department: "Analytics",
        position: "Data Analyst",
        type: "Employee",
        roles: ["Analyst"],
        groups: [],
        directPermissions: []
    },

    {
        id: "EMP003",
        name: "Meera",
        department: "IT",
        position: "Database Administrator",
        type: "Employee",
        roles: ["DBA"],
        groups: [],
        directPermissions: []
    },

    {
        id: "EMP004",
        name: "Kabir",
        department: "Support",
        position: "Customer Support Agent",
        type: "Employee",
        roles: [],
        groups: ["SupportTeam"],
        directPermissions: []
    },

    {
        id: "EMP005",
        name: "Neha",
        department: "Engineering",
        position: "Engineering Manager",
        type: "Employee",
        roles: [],
        groups: [],
        directPermissions: []
    },

    {
        id: "SVC001",
        name: "legacy_service",
        department: "IT",
        position: "Dormant Service Account",
        type: "Service Account",
        roles: ["Developer"],
        groups: [],
        directPermissions: []
    },

    {
        id: "SHR001",
        name: "support_shared",
        department: "Support",
        position: "Shared Account",
        type: "Shared Account",
        roles: ["Support"],
        groups: [],
        directPermissions: []
    }
];


// 5. INITIAL TEMPORARY GRANTS
// A demonstration grant lasting 45 minutes
// from the time the application is loaded.

const temporaryGrants = [
    {
        id: "TEMP001",
        employeeId: "EMP002",
        database: "DB001",
        object: "customers",
        action: "SELECT",
        approvedBy: "Meera",
        expiresAt: Date.now() + 45 * 60 * 1000
    }
];


// 6. SAMPLE ACCESS RISKS

const risks = [
    {
        id: "RISK001",
        employeeId: "EMP001",
        title: "Excessive permissions",
        description: "Analytics access may no longer be required.",
        database: "DB003",
        severity: "High",
        status: "Open"
    },
    {
        id: "RISK002",
        employeeId: "SVC001",
        title: "Dormant account",
        description: "Service account belongs to an inactive project.",
        severity: "Medium",
        status: "Open"
    },
    {
        id: "RISK003",
        employeeId: "SHR001",
        title: "Shared credentials",
        description: "Multiple employees use a single account.",
        severity: "Medium",
        status: "Open"
    }
];


// 7. INITIAL ACCESS REQUEST

const accessRequests = [
    {
        id: "REQ001",
        employeeId: "EMP001",
        database: "DB002",
        object: "orders",
        action: "UPDATE",
        duration: 120,
        reason: "Investigate incorrect order status.",
        status: "Pending"
    }
];

console.log("AccessGuard sample data loaded.");
