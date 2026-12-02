import mongoose, { ClientSession } from 'mongoose';

async function isReplicaSetAvailable(): Promise<boolean> {
  try {
    const db = mongoose.connection.db;
    if (!db) return false;
    const hello = await db.admin().command({ hello: 1 });
    return Boolean(hello?.setName);
  } catch {
    return false;
  }
}

function isUnsupportedTransactionError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: number }).code;
  const message = (err as { message?: string }).message ?? '';
  return (
    code === 20 ||
    /Transaction numbers are only allowed|replica set/i.test(message)
  );
}

/**
 * Runs an operation inside a MongoDB transaction when connected to a replica set,
 * and falls back gracefully to non-transactional execution on standalone instances.
 */
export async function withOptionalTransaction<T>(
  work: (session?: ClientSession) => Promise<T>
): Promise<T> {
  const replicaSet = await isReplicaSetAvailable();
  if (!replicaSet) {
    return work(undefined);
  }

  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    if (isUnsupportedTransactionError(err)) {
      return work(undefined);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}
