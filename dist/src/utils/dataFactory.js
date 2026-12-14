"use strict";
/**
 * Generates unique, self-describing test data so parallel runs (and other
 * people using the shared demo site) never collide.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.fullName = exports.DataFactory = void 0;
exports.pick = pick;
exports.randomDigits = randomDigits;
exports.randomLetters = randomLetters;
exports.uniqueId = uniqueId;
const FIRST_NAMES = ['Aarav', 'Diya', 'Kabir', 'Meera', 'Rohan', 'Anika', 'Vihaan', 'Isha', 'Arjun', 'Sara'];
const LAST_NAMES = ['Sharma', 'Nair', 'Iyer', 'Menon', 'Patel', 'Reddy', 'Kapoor', 'Das', 'Pillai', 'Rao'];
const NATIONALITIES = ['Indian', 'Canadian', 'Australian', 'British', 'German'];
const MARITAL_STATUSES = ['Single', 'Married', 'Other'];
function pick(items) {
    return items[Math.floor(Math.random() * items.length)];
}
function randomDigits(length) {
    let out = '';
    for (let i = 0; i < length; i++)
        out += Math.floor(Math.random() * 10);
    return out;
}
function randomLetters(length) {
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    let out = '';
    for (let i = 0; i < length; i++)
        out += letters[Math.floor(Math.random() * letters.length)];
    return out;
}
/** Short id that is unique enough per run: time-based plus random digits. */
function uniqueId() {
    return `${Date.now().toString().slice(-6)}${randomDigits(2)}`;
}
exports.DataFactory = {
    employee() {
        const id = uniqueId();
        const firstName = pick(FIRST_NAMES);
        return {
            firstName,
            middleName: 'QA',
            lastName: `${pick(LAST_NAMES)}${randomLetters(4)}`,
            employeeId: `QA${id}`.slice(0, 10), // OrangeHRM limit: 10 chars
            username: `qa.${firstName.toLowerCase()}.${id}`,
            // Meets the OrangeHRM policy: 8+ chars, upper, lower, digit, special.
            password: `Qa@${randomDigits(4)}xyz`,
        };
    },
    employeeUpdate() {
        return {
            middleName: 'Updated',
            lastName: `Edited${randomLetters(4)}`,
            otherId: `OID-${randomDigits(5)}`,
            driversLicense: `DL${randomDigits(8)}`,
            nationality: pick(NATIONALITIES),
            maritalStatus: pick(MARITAL_STATUSES),
        };
    },
};
const fullName = (e) => `${e.firstName} ${e.lastName}`;
exports.fullName = fullName;
//# sourceMappingURL=dataFactory.js.map