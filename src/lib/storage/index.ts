import { IndexedDBStorage } from "./indexeddb";
import { StorageService } from "./types";

// This exports a single instance of the active storage implementation.
// To change the storage tomorrow (e.g. to LocalStorage, API, Firebase), 
// just swap the implementation here.
export const storage: StorageService = new IndexedDBStorage();
