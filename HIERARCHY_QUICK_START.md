# Quick Start Guide: Hierarchy Management

## How to Use the New Hierarchy Feature

### Step 1: Access Hierarchy Management
1. Login as **Admin**
2. Click **"Hierarchy Management"** in the left sidebar
3. You'll see a table of all users (employees and managers)

### Step 2: Assign a Department to a User
1. Click **"Edit"** button next to any user
2. In the modal, enter a **Department/Team** name (e.g., "Software Engineering", "Data Science", "Marketing")
3. Click **"Save Changes"**

### Step 3: Promote an Employee to Manager
1. Click **"Edit"** on the user you want to promote
2. Change **Role** from "Employee" to "Manager"
3. Ensure they have a **Department** assigned
4. Click **"Save Changes"**
5. ✅ The user is now a Manager and can have employees reporting to them

### Step 4: Assign Employees to a Manager
1. Click **"Edit"** on an employee
2. Select their **Department** (must match manager's department)
3. In **"Assign Manager"** dropdown, select a manager
4. Click **"Save Changes"**
5. ✅ The employee now reports to that manager

## Example Workflow

### Creating a Software Team

**Step 1: Create the Manager**
- Edit User: John Doe
- Role: Manager
- Department: Software Engineering
- Manager: (none - managers don't have managers)
- ✅ Save

**Step 2: Assign Employees to the Team**
- Edit User: Alice Smith
- Role: Employee
- Department: Software Engineering
- Manager: John Doe
- ✅ Save

- Edit User: Bob Johnson
- Role: Employee
- Department: Software Engineering
- Manager: John Doe
- ✅ Save

**Result:**
```
Software Engineering Team
└── John Doe (Manager)
    ├── Alice Smith (Employee)
    └── Bob Johnson (Employee)
```

### Creating Multiple Teams

**Software Team:**
- Manager: John Doe
- Department: Software Engineering
- Employees: Alice, Bob

**Data Science Team:**
- Manager: Jane Wilson
- Department: Data Science
- Employees: Charlie, Diana

**Marketing Team:**
- Manager: Mike Brown
- Department: Marketing
- Employees: Emma, Frank

## Important Rules

### ✅ What You CAN Do:
- Assign any department name to users
- Promote employees to managers
- Demote managers to employees
- Assign employees to managers in the SAME department
- Remove department assignments
- Remove manager assignments

### ❌ What You CANNOT Do:
- Assign an employee to a manager from a DIFFERENT department
  - Example: Software employee → Data Science manager ❌
- Assign a manager to another manager
  - Managers always have managerId = null
- Promote to manager without a department
  - Department is required for managers

## Visual Indicators

### Role Badges:
- 🟣 **Purple Badge** = Manager
- 🔵 **Blue Badge** = Employee

### Status Indicators:
- **"Not assigned"** (gray italic) = No department set
- **"No manager"** (gray italic) = No manager assigned

## Tips

1. **Start with Departments**: Assign departments to users before assigning managers
2. **Create Managers First**: Promote users to managers before assigning employees to them
3. **Keep Teams Organized**: Use consistent department names (e.g., "Software Engineering" not "Software Eng" or "SWE")
4. **Department Matching**: Always ensure employee and manager are in the same department

## Troubleshooting

**Error: "Cannot assign employee to manager from different department"**
- ✅ Solution: Make sure both employee and manager have the SAME department name

**Error: "Department is required when promoting to manager"**
- ✅ Solution: Enter a department name before changing role to Manager

**Manager dropdown is empty**
- ✅ Solution: First create some managers by promoting employees and assigning them departments

## Registration Note

When new users register:
- They are created as **Employees**
- No department assigned
- No manager assigned
- Admin must manually assign them through Hierarchy Management

This keeps registration simple and gives admin full control over the organizational structure!
