"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrangeHrmApi = void 0;
const logger_1 = require("./logger");
/**
 * Thin client for OrangeHRM's REST API (api/v2). It reuses the session
 * cookie of the request context it is given, so pass the admin context.
 * Used for fast setup/teardown, never for the behaviour under test.
 */
class OrangeHrmApi {
    request;
    constructor(request) {
        this.request = request;
    }
    /** empNumbers of employees whose Employee Id matches exactly. */
    async findEmployeeNumbers(employeeId) {
        const res = await this.request.get('api/v2/pim/employees', {
            params: { employeeId, includeEmployees: 'onlyCurrent', limit: 50 },
        });
        if (!res.ok())
            throw new Error(`Employee search failed: ${res.status()}`);
        const body = (await res.json());
        return body.data.filter((e) => e.employeeId === employeeId).map((e) => e.empNumber);
    }
    async deleteEmployees(empNumbers) {
        if (!empNumbers.length)
            return;
        const res = await this.request.delete('api/v2/pim/employees', { data: { ids: empNumbers } });
        if (!res.ok())
            throw new Error(`Employee delete failed: ${res.status()} ${await res.text()}`);
    }
    /** Best-effort cleanup: never fails the run, only logs. */
    async safeDeleteEmployeeById(employeeId) {
        try {
            const ids = await this.findEmployeeNumbers(employeeId);
            await this.deleteEmployees(ids);
            if (ids.length)
                logger_1.logger.info(`Cleanup: deleted leftover employee ${employeeId}`);
        }
        catch (error) {
            logger_1.logger.warn(`Cleanup of employee ${employeeId} failed`, error);
        }
    }
}
exports.OrangeHrmApi = OrangeHrmApi;
//# sourceMappingURL=apiClient.js.map