import 'reflect-metadata';
import { jest } from '@jest/globals';

// Native ESM gives no global jest object; specs use it as in CommonJS (spec 020).
Object.assign(globalThis, { jest });
import { assertDatabaseTestEnvironment } from './database-environment.js';

assertDatabaseTestEnvironment(process.env);

// Spec 041: the suites sign in many times from one address into one database.
// Only the tests of the limit itself share the count between instances.
process.env.THROTTLE_SHARED_CREDENTIALS ??= 'false';
