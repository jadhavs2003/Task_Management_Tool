# Hierarchy Management System - Implementation Guide

## Overview

This document describes the enhanced hierarchy management system that allows administrators to assign employees to managers using a clean, form-based UI and visualize the organizational hierarchy in a tree structure.

## Features Implemented

### 1. **Form-Based Hierarchy Assignment**
- **Department Selection**: Choose the department for hierarchy assignment
- **Manager Selection**: Select a manager from the chosen department
- **Multi-Select Employee Assignment**: Assign multiple employees to the selected manager at once
- **Department-Based Filtering**: Only shows managers and employees from the same department
- **Validation**: Ensures all assignments follow business rules

### 2. **Hierarchy Tree Visualization**
- **Department-Level Grouping**: Organizes users by department
- **Manager-Employee Relationships**: Shows which employees report to which managers
- **Expandable/Collapsible Nodes**: Click to expand or collapse departments and managers
- **Visual Indicators**: Color-coded badges for different roles and statuses
- **Unassigned Employees**: Highlights employees without managers

### 3. **Individual User Editing**
- **Edit Modal**: Retained the existing edit functionality for individual user updates
- **Role Management**: Change user roles (Employee/Manager)
- **Department Assignment**: Assign or change user departments
- **Manager Assignment**: Assign individual employees to managers

## Business Rules Enforced

1. ✅ **Department Separation**: Managers can only manage employees in the same department
2. ✅ **One Manager Per Employee**: Each employee can report to only one manager
3. ✅ **Multiple Employees Per Manager**: A manager can have multiple employees
4. ✅ **No Self-Assignment**: Managers cannot assign themselves
5. ✅ **Admin Exclusion**: Admin users do not appear in hierarchy assignment dropdowns
6. ✅ **Manager Restrictions**: Managers cannot have a manager assigned to them

## API Endpoints

### New Endpoint: `/api/admin/hierarchy/assign-employees`
**Method**: POST

**Purpose**: Bulk assign multiple employees to a manager

**Request Body**:
```json
{
  "managerId": "string",
  "employeeIds": ["string", "string", ...],
  "department": "string"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Successfully assigned 3 employee(s) to manager",
  "data": {
    "assignedCount": 3,
    "managerId": "...",
    "managerName": "John Doe",
    "department": "Software"
  }
}
```

**Validations**:
- Manager must exist and have role 'manager'
- All employees must exist and have role 'employee'
- Manager and employees must be in the same department
- At least one employee must be selected

### Existing Endpoints (Unchanged)
- `GET /api/admin/hierarchy/available-users` - Fetch all users for hierarchy management
- `PUT /api/admin/hierarchy/update` - Update individual user hierarchy

## Components

### 1. **HierarchyAssignmentForm**
Location: `src/components/features/hierarchy/HierarchyAssignmentForm.tsx`

**Props**:
- `users`: Array of HierarchyUser objects
- `onAssignmentComplete`: Callback function to refresh data after successful assignment

**Features**:
- Department dropdown (populated from existing departments)
- Manager dropdown (filtered by selected department)
- Multi-select employee list with checkboxes
- Select All/Deselect All functionality
- Real-time validation and error messages
- Success notifications

### 2. **HierarchyTree**
Location: `src/components/features/hierarchy/HierarchyTree.tsx`

**Props**:
- `users`: Array of HierarchyUser objects

**Features**:
- Hierarchical tree structure (Department → Manager → Employee)
- Expandable/collapsible nodes
- Visual indicators for roles and statuses
- Shows unassigned employees
- Empty state handling
- Color-coded badges

### 3. **Admin Dashboard Integration**
Location: `src/app/(dashboard)/admin/dashboard/page.tsx`

**Updates**:
- Added imports for new components
- Integrated HierarchyAssignmentForm above the tree
- Integrated HierarchyTree for visualization
- Retained existing user table for individual edits
- Retained existing edit modal functionality

## User Interface Flow

### Assigning Employees to a Manager

1. **Select Department**
   - Choose from existing departments in the dropdown
   - This filters available managers and employees

2. **Select Manager**
   - Choose a manager from the selected department
   - Only users with role 'manager' are shown

3. **Select Employees**
   - Check one or more employees to assign
   - Employees already assigned to the selected manager are excluded
   - Use "Select All" for bulk selection

4. **Submit Assignment**
   - Click "Assign Employees" button
   - System validates and processes the assignment
   - Success message appears
   - Form resets automatically
   - Tree and table refresh with updated data

### Viewing Hierarchy

1. **Expand Departments**
   - Click on a department to expand/collapse
   - Shows all managers and employees in that department

2. **Expand Managers**
   - Click on a manager to expand/collapse
   - Shows all employees reporting to that manager

3. **Visual Indicators**
   - **Blue**: Departments
   - **Purple**: Managers
   - **Green**: Employees with managers
   - **Orange**: Unassigned employees

### Individual Editing

1. **Click Edit Button**
   - Opens modal for the selected user
   - Can change role, department, and manager

2. **Make Changes**
   - Update fields as needed
   - System validates department matching

3. **Save Changes**
   - Click "Save Changes"
   - Modal closes after successful update
   - Data refreshes automatically

## Database Schema

No changes were made to the database schema. The system uses existing fields:

```typescript
interface IUser {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  role: 'admin' | 'employee' | 'manager';
  department?: string;
  managerId?: mongoose.Types.ObjectId | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

## Testing Checklist

### Assignment Form
- [ ] Department dropdown shows all unique departments
- [ ] Manager dropdown filters by selected department
- [ ] Employee list filters by selected department
- [ ] Employees already assigned to selected manager are excluded
- [ ] Select All/Deselect All works correctly
- [ ] Form validates required fields
- [ ] Success message appears after assignment
- [ ] Form resets after successful assignment
- [ ] Data refreshes automatically

### Hierarchy Tree
- [ ] Departments are grouped correctly
- [ ] Managers appear under correct departments
- [ ] Employees appear under correct managers
- [ ] Unassigned employees are highlighted
- [ ] Expand/collapse works for all nodes
- [ ] Empty states display correctly
- [ ] Color coding is consistent

### Individual Editing
- [ ] Edit modal opens correctly
- [ ] Role change works (employee ↔ manager)
- [ ] Department assignment works
- [ ] Manager assignment validates department matching
- [ ] Managers cannot have managers assigned
- [ ] Changes persist after save
- [ ] Data refreshes after save

### Business Rules
- [ ] Cannot assign employee to manager from different department
- [ ] Cannot assign manager to themselves
- [ ] Admin users don't appear in dropdowns
- [ ] One employee can only have one manager
- [ ] One manager can have multiple employees

## Backward Compatibility

✅ **All existing functionality is preserved**:
- Individual user editing still works via Edit button
- Existing API endpoints remain unchanged
- Database schema unchanged
- Authentication and authorization unchanged
- All other admin dashboard features unaffected

## Future Enhancements (Optional)

1. **Drag-and-Drop**: Allow drag-and-drop reassignment in the tree view
2. **Bulk Operations**: Bulk remove employees from managers
3. **History Tracking**: Show hierarchy change history
4. **Export**: Export hierarchy tree as PDF or image
5. **Search/Filter**: Search and filter in the tree view
6. **Notifications**: Notify users when their manager changes

## Troubleshooting

### Issue: Manager dropdown is empty
**Solution**: Ensure there are users with role 'manager' in the selected department

### Issue: Employee list is empty
**Solution**: Ensure there are users with role 'employee' in the selected department who aren't already assigned to the selected manager

### Issue: Assignment fails with department mismatch
**Solution**: Verify that the manager's department matches the selected department exactly (case-sensitive)

### Issue: Tree doesn't show employees under manager
**Solution**: Ensure employees have the correct managerId and department set

## Support

For issues or questions, refer to:
- API documentation in route files
- Component prop types and comments
- Existing hierarchy documentation files
