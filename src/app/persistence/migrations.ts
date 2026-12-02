import { createMigrate, type MigrationManifest } from "redux-persist";
export const PERSIST_VERSION = 2;
// The transform normalizes the optional batch fields on rehydration.
const migrations: MigrationManifest = {
  1: (state) => state,
  2: (state) => state,
};
export const persistMigrate = createMigrate(migrations, {
  debug: import.meta.env.DEV,
});
