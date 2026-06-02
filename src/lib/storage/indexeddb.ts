import { Channel, SavedVideo, Course, WatchedVideo, StorageService } from "./types";

const DB_NAME = "yt_playlist_db";
const CHANNELS_STORE = "channels";
const SAVED_VIDEOS_STORE = "savedVideos";
const COURSES_STORE = "courses";
const WATCHED_VIDEOS_STORE = "watchedVideos";
const DB_VERSION = 3;

function getDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    // Check if we are in the browser
    if (typeof window === "undefined") {
      return reject(new Error("IndexedDB is not available on the server."));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(CHANNELS_STORE)) {
        db.createObjectStore(CHANNELS_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(SAVED_VIDEOS_STORE)) {
        const store = db.createObjectStore(SAVED_VIDEOS_STORE, {
          keyPath: "id",
        });
        store.createIndex("savedAt", "savedAt", { unique: false });
      }
      if (!db.objectStoreNames.contains(COURSES_STORE)) {
        db.createObjectStore(COURSES_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(WATCHED_VIDEOS_STORE)) {
        db.createObjectStore(WATCHED_VIDEOS_STORE, { keyPath: "id" });
      }
    };
  });
}

export class IndexedDBStorage implements StorageService {
  // ── Channels ─────────────────────────────────────────────────────────────

  async getChannels(): Promise<Channel[]> {
    try {
      const db = await getDb();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(CHANNELS_STORE, "readonly");
        const store = transaction.objectStore(CHANNELS_STORE);
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.warn("Storage warning (getChannels):", error);
      return [];
    }
  }

  async addChannel(channel: Channel): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(CHANNELS_STORE, "readwrite");
      const store = transaction.objectStore(CHANNELS_STORE);
      const request = store.put(channel);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async removeChannel(id: string): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(CHANNELS_STORE, "readwrite");
      const store = transaction.objectStore(CHANNELS_STORE);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // ── Saved Videos ─────────────────────────────────────────────────────────

  async getSavedVideos(): Promise<SavedVideo[]> {
    try {
      const db = await getDb();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(SAVED_VIDEOS_STORE, "readonly");
        const store = transaction.objectStore(SAVED_VIDEOS_STORE);
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.warn("Storage warning (getSavedVideos):", error);
      return [];
    }
  }

  async saveVideo(video: SavedVideo): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(SAVED_VIDEOS_STORE, "readwrite");
      const store = transaction.objectStore(SAVED_VIDEOS_STORE);
      const request = store.put(video);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async unsaveVideo(id: string): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(SAVED_VIDEOS_STORE, "readwrite");
      const store = transaction.objectStore(SAVED_VIDEOS_STORE);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async isVideoSaved(id: string): Promise<boolean> {
    try {
      const db = await getDb();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(SAVED_VIDEOS_STORE, "readonly");
        const store = transaction.objectStore(SAVED_VIDEOS_STORE);
        const request = store.get(id);

        request.onsuccess = () => resolve(request.result !== undefined);
        request.onerror = () => reject(request.error);
      });
    } catch {
      return false;
    }
  }

  // ── Courses ──────────────────────────────────────────────────────────────

  async getCourses(): Promise<Course[]> {
    try {
      const db = await getDb();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(COURSES_STORE, "readonly");
        const store = transaction.objectStore(COURSES_STORE);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.warn("Storage warning (getCourses):", error);
      return [];
    }
  }

  async addCourse(course: Course): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(COURSES_STORE, "readwrite");
      const store = transaction.objectStore(COURSES_STORE);
      const request = store.put(course);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async removeCourse(id: string): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(COURSES_STORE, "readwrite");
      const store = transaction.objectStore(COURSES_STORE);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // ── Watched Videos ───────────────────────────────────────────────────────

  async getWatchedVideos(): Promise<WatchedVideo[]> {
    try {
      const db = await getDb();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(WATCHED_VIDEOS_STORE, "readonly");
        const store = transaction.objectStore(WATCHED_VIDEOS_STORE);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.warn("Storage warning (getWatchedVideos):", error);
      return [];
    }
  }

  async markVideoWatched(id: string): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(WATCHED_VIDEOS_STORE, "readwrite");
      const store = transaction.objectStore(WATCHED_VIDEOS_STORE);
      const request = store.put({ id, watchedAt: Date.now() });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async unmarkVideoWatched(id: string): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(WATCHED_VIDEOS_STORE, "readwrite");
      const store = transaction.objectStore(WATCHED_VIDEOS_STORE);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async isVideoWatched(id: string): Promise<boolean> {
    try {
      const db = await getDb();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(WATCHED_VIDEOS_STORE, "readonly");
        const store = transaction.objectStore(WATCHED_VIDEOS_STORE);
        const request = store.get(id);
        request.onsuccess = () => resolve(request.result !== undefined);
        request.onerror = () => reject(request.error);
      });
    } catch {
      return false;
    }
  }
}
