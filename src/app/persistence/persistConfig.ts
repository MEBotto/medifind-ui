import type { PersistConfig } from "redux-persist";

import storage from "redux-persist/lib/storage";

import autoMergeLevel1 from "redux-persist/lib/stateReconciler/autoMergeLevel1";

import { cartTransform } from "./cartTransform";

import { PERSIST_VERSION, persistMigrate } from "./migrations";

export function createPersistConfig<State>(): PersistConfig<State> {
  return {
    key: "medifind",

    version: PERSIST_VERSION,

    storage,

    whitelist: ["cart"],

    transforms: [cartTransform],

    migrate: persistMigrate,

    stateReconciler: autoMergeLevel1,

    debug: import.meta.env.DEV,
  };
}
