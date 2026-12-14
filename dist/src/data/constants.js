"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoleMenu = exports.Message = exports.Route = exports.Tag = void 0;
/**
 * Tagging strategy. Every test carries one "suite level" tag and one or more
 * "feature" tags, so runs can be sliced either way:
 *   npx playwright test --grep @smoke
 *   npx playwright test --grep "@employee.*@smoke"   (feature AND level)
 *   npx playwright test --grep-invert @negative
 */
exports.Tag = {
    // Suite level
    SMOKE: '@smoke', // critical path, fast, run on every deploy
    REGRESSION: '@regression', // full coverage
    E2E: '@e2e', // multi-step end-to-end flows
    // Feature area
    AUTH: '@auth',
    EMPLOYEE: '@employee',
    RBAC: '@rbac',
    // Test type
    NEGATIVE: '@negative',
};
/** Paths relative to BASE_URL (…/web/index.php/). */
exports.Route = {
    LOGIN: 'auth/login',
    DASHBOARD: 'dashboard/index',
    EMPLOYEE_LIST: 'pim/viewEmployeeList',
    ADD_EMPLOYEE: 'pim/addEmployee',
    PERSONAL_DETAILS: (empNumber) => `pim/viewPersonalDetails/empNumber/${empNumber}`,
    SYSTEM_USERS: 'admin/viewSystemUsers',
};
exports.Message = {
    SAVED: 'Successfully Saved',
    UPDATED: 'Successfully Updated',
    DELETED: 'Successfully Deleted',
    INVALID_CREDENTIALS: 'Invalid credentials',
    REQUIRED: 'Required',
    NO_RECORDS: 'No Records Found',
};
/** Side-menu modules each role is expected to see / not see. */
exports.RoleMenu = {
    Admin: {
        visible: ['Admin', 'PIM', 'Leave', 'Time', 'Recruitment', 'My Info', 'Dashboard', 'Directory', 'Maintenance'],
        hidden: [],
    },
    ESS: {
        visible: ['Leave', 'Time', 'My Info', 'Dashboard', 'Directory'],
        hidden: ['Admin', 'PIM', 'Recruitment', 'Maintenance'],
    },
};
//# sourceMappingURL=constants.js.map