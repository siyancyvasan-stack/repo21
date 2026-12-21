import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';

// Resolve the backend configuration independently of the launch directory.
if (process.env.NODE_ENV !== 'test') {
    config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
}
