import { MongoClient } from "mongodb";

// One shared MongoClient for the app, using the native MongoDB driver.
// In development, Next.js hot reload re-runs this module, so the client
// is cached on globalThis to stop every save from opening a new pool.
// The app code, Better Auth and the scripts all use this same client.

export const DB_NAME = "drave";
const isDev = process.env.NODE_ENV === "development";

let sharedClient; // used outside development

function createClient() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is missing. Add MONGODB_URI=<your MongoDB connection string> to .env.local"
    );
  }

  return new MongoClient(uri);
}

// The shared client object, right away (not awaited). The driver connects on
// the first query. Better Auth needs it this way because its adapter is set up
// when src/lib/auth.js loads.
export function getMongoClient() {
  if (isDev) {
    globalThis._mongoClient ??= createClient();
    return globalThis._mongoClient;
  }

  sharedClient ??= createClient();
  return sharedClient;
}

// The connected client. connect() does nothing if already connected,
// and can be called again after a failed attempt.
export async function getClient() {
  const client = getMongoClient();
  await client.connect();
  return client;
}

// Returns the "drave" database
export async function getDb() {
  const client = await getClient();
  return client.db(DB_NAME);
}
