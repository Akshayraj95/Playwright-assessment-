/**
 * Generates unique, self-describing test data so parallel runs (and other
 * people using the shared demo site) never collide.
 */

const FIRST_NAMES = ['Aarav', 'Diya', 'Kabir', 'Meera', 'Rohan', 'Anika', 'Vihaan', 'Isha', 'Arjun', 'Sara'];
const LAST_NAMES = ['Sharma', 'Nair', 'Iyer', 'Menon', 'Patel', 'Reddy', 'Kapoor', 'Das', 'Pillai', 'Rao'];
const NATIONALITIES = ['Indian', 'Canadian', 'Australian', 'British', 'German'];
const MARITAL_STATUSES = ['Single', 'Married', 'Other'];

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function randomDigits(length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) out += Math.floor(Math.random() * 10);
  return out;
}

export function randomLetters(length: number): string {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  let out = '';
  for (let i = 0; i < length; i++) out += letters[Math.floor(Math.random() * letters.length)];
  return out;
}

/** Short id that is unique enough per run: time-based plus random digits. */
export function uniqueId(): string {
  return `${Date.now().toString().slice(-6)}${randomDigits(2)}`;
}

export interface EmployeeData {
  firstName: string;
  middleName: string;
  lastName: string;
  employeeId: string;
  username: string;
  password: string;
}

export interface EmployeeUpdateData {
  middleName: string;
  lastName: string;
  otherId: string;
  driversLicense: string;
  nationality: string;
  maritalStatus: string;
}

export const DataFactory = {
  employee(): EmployeeData {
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

  employeeUpdate(): EmployeeUpdateData {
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

export const fullName = (e: Pick<EmployeeData, 'firstName' | 'lastName'>) => `${e.firstName} ${e.lastName}`;
