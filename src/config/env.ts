import { config } from 'dotenv';

// The first file that sets a variable wins, and real shell or CI variables win over both.
// .env.example is committed, so a fresh clone runs without creating .env.
config({ path: ['.env', '.env.example'], quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is missing. Set it in .env or in the shell. See .env.example.`);
  }
  return value;
}

export const env = {
  baseUrl: required('BASE_URL'),
  adminUsername: required('ADMIN_USERNAME'),
  adminPassword: required('ADMIN_PASSWORD'),
};
