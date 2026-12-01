import { createMigrate, type MigrationManifest } from "redux-persist";

export const PERSIST_VERSION = 1;

const migrations: MigrationManifest = {
  1: (state) => state,
};

export const persistMigrate = createMigrate(migrations, {
  debug: import.meta.env.DEV,
});
