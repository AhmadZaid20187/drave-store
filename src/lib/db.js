import { MongoClient } from "mongodb";

// One shared MongoClient for the app, using the native MongoDB driver.
// In development, Next.js hot reload re-runs this module, so the connection
// is cached on globalThis to stop every save from opening a new pool.

const DB_NAME = "drave";
const isDev = process.env.NODE_ENV === "development";

let clientPromise; // used outside development

function connect() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is missing. Add MONGODB_URI=<your MongoDB connection string> to .env.local"
    );
  }

  return new MongoClient(uri).connect().catch((error) => {
    // Forget the failed attempt so the next call can try again
    if (isDev) globalThis._mongoClientPromise = undefined;
    else clientPromise = undefined;
    throw error;
  });
}

// Returns the connected MongoClient (Better Auth and scripts need it)
export function getClient() {
  if (isDev) {
    globalThis._mongoClientPromise ??= connect();
    return globalThis._mongoClientPromise;
  }

  clientPromise ??= connect();
  return clientPromise;
}

// Returns the "drave" database
export async function getDb() {
  const client = await getClient();
  return client.db(DB_NAME);
}
