/* ذخیره‌سازی فایلی برای محیط توسعه و تست — بدون نیاز به PostgreSQL.
   همان اینترفیس PrismaStore را دارد تا سرویس‌ها به هر دو یکی باشند. */

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const EMPTY = () => ({
  users: [],
  projects: [],
  projectData: [],
  websites: [],
  revisions: [],
  usage: [],
  templates: [],
  uploads: []
});

function clone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function now() {
  return new Date().toISOString();
}

export async function createJsonStore(file) {
  let db = EMPTY();
  let writing = Promise.resolve();

  async function load() {
    try {
      const raw = await fs.readFile(file, "utf8");
      const parsed = JSON.parse(raw);
      db = { ...EMPTY(), ...parsed };
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      db = EMPTY();
      await persist();
    }
  }

  function persist() {
    const snapshot = JSON.stringify(db, null, 2);
    writing = writing.then(async () => {
      await fs.mkdir(path.dirname(file), { recursive: true });
      const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(temp, snapshot, "utf8");
      await fs.rename(temp, file);
    });
    return writing;
  }

  await load();

  const matches = (item, filter) =>
    Object.entries(filter || {}).every(([key, value]) => item[key] === value);
  const byDateDesc = (a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""));

  const store = {
    kind: "json",
    file,

    users: {
      async create(data) {
        const row = {
          id: crypto.randomUUID(),
          role: "USER",
          active: true,
          tokenVersion: 0,
          createdAt: now(),
          updatedAt: now(),
          ...data
        };
        db.users.push(row);
        await persist();
        return clone(row);
      },
      async findById(id) {
        return clone(db.users.find((item) => item.id === id) || null);
      },
      async findByEmail(email) {
        const value = String(email || "").toLowerCase();
        return clone(db.users.find((item) => item.email.toLowerCase() === value) || null);
      },
      async update(id, patch) {
        const row = db.users.find((item) => item.id === id);
        if (!row) return null;
        Object.assign(row, patch, { updatedAt: now() });
        await persist();
        return clone(row);
      },
      async list({ take = 50, skip = 0, search = "" } = {}) {
        const q = String(search || "").toLowerCase();
        const rows = db.users
          .filter((item) => !q || item.name.toLowerCase().includes(q) || item.email.toLowerCase().includes(q))
          .sort(byDateDesc);
        return clone(rows.slice(skip, skip + take));
      },
      async count() {
        return db.users.length;
      },
      async countByRole(role) {
        return db.users.filter((item) => item.role === role).length;
      }
    },

    projects: {
      async create(data) {
        const row = { id: crypto.randomUUID(), status: "DRAFT", description: "", createdAt: now(), updatedAt: now(), ...data };
        db.projects.push(row);
        await persist();
        return clone(row);
      },
      async findById(id) {
        return clone(db.projects.find((item) => item.id === id) || null);
      },
      async listByUser(userId, { take = 50, skip = 0 } = {}) {
        return clone(
          db.projects.filter((item) => item.userId === userId).sort(byDateDesc).slice(skip, skip + take)
        );
      },
      async listAll({ take = 50, skip = 0 } = {}) {
        return clone(db.projects.sort(byDateDesc).slice(skip, skip + take));
      },
      async countByUser(userId) {
        return db.projects.filter((item) => item.userId === userId).length;
      },
      async count() {
        return db.projects.length;
      },
      async update(id, patch) {
        const row = db.projects.find((item) => item.id === id);
        if (!row) return null;
        Object.assign(row, patch, { updatedAt: now() });
        await persist();
        return clone(row);
      },
      async remove(id) {
        const index = db.projects.findIndex((item) => item.id === id);
        if (index === -1) return false;
        db.projects.splice(index, 1);
        db.projectData = db.projectData.filter((item) => item.projectId !== id);
        db.websites = db.websites.filter((item) => item.projectId !== id);
        db.revisions = db.revisions.filter((item) => item.projectId !== id);
        db.uploads = db.uploads.map((item) => (item.projectId === id ? { ...item, projectId: null } : item));
        db.usage = db.usage.filter((item) => item.projectId !== id);
        await persist();
        return true;
      }
    },

    projectData: {
      async get(projectId) {
        return clone(db.projectData.find((item) => item.projectId === projectId) || null);
      },
      async upsert(projectId, payload) {
        const row = db.projectData.find((item) => item.projectId === projectId);
        if (row) {
          Object.assign(row, payload, { updatedAt: now() });
          await persist();
          return clone(row);
        }
        const fresh = {
          id: crypto.randomUUID(),
          projectId,
          brandInfo: {},
          designSettings: {},
          pages: { selected: ["home"], custom: [] },
          features: [],
          contactInfo: {},
          content: {},
          uploadedAssets: {},
          createdAt: now(),
          updatedAt: now(),
          ...payload
        };
        db.projectData.push(fresh);
        await persist();
        return clone(fresh);
      }
    },

    websites: {
      async create(data) {
        const row = { id: crypto.randomUUID(), createdAt: now(), meta: {}, ...data };
        db.websites.push(row);
        await persist();
        return clone(row);
      },
      async latest(projectId) {
        const rows = db.websites.filter((item) => item.projectId === projectId).sort((a, b) => b.version - a.version);
        return clone(rows[0] || null);
      },
      async findByVersion(projectId, version) {
        return clone(db.websites.find((item) => item.projectId === projectId && item.version === version) || null);
      },
      async listByProject(projectId, { take = 50 } = {}) {
        return clone(
          db.websites
            .filter((item) => item.projectId === projectId)
            .sort((a, b) => b.version - a.version)
            .slice(0, take)
        );
      },
      async maxVersion(projectId) {
        return db.websites.filter((item) => item.projectId === projectId).reduce((max, item) => Math.max(max, item.version), 0);
      },
      async count() {
        return db.websites.length;
      }
    },

    revisions: {
      async create(data) {
        const row = { id: crypto.randomUUID(), createdAt: now(), ...data };
        db.revisions.push(row);
        await persist();
        return clone(row);
      },
      async listByProject(projectId, { take = 50 } = {}) {
        return clone(
          db.revisions
            .filter((item) => item.projectId === projectId)
            .sort((a, b) => b.version - a.version)
            .slice(0, take)
        );
      },
      async findByVersion(projectId, version) {
        return clone(db.revisions.find((item) => item.projectId === projectId && item.version === version) || null);
      }
    },

    usage: {
      async log(data) {
        const row = { id: crypto.randomUUID(), createdAt: now(), ...data };
        db.usage.push(row);
        if (db.usage.length > 5000) db.usage = db.usage.slice(-4000);
        await persist();
        return clone(row);
      },
      async list({ take = 100, skip = 0, action } = {}) {
        const rows = db.usage
          .filter((item) => !action || item.action === action)
          .sort(byDateDesc)
          .slice(skip, skip + take);
        return clone(rows);
      },
      async count() {
        return db.usage.length;
      },
      async countByAction() {
        const out = {};
        for (const item of db.usage) out[item.action] = (out[item.action] || 0) + 1;
        return out;
      }
    },

    templates: {
      async upsertMany(list) {
        for (const template of list) {
          const index = db.templates.findIndex((item) => item.id === template.id);
          if (index === -1) {
            db.templates.push({ isActive: true, previewImage: null, createdAt: now(), updatedAt: now(), ...template });
          } else {
            db.templates[index] = { ...db.templates[index], ...template, updatedAt: now() };
          }
        }
        await persist();
        return db.templates.length;
      },
      async list({ includeInactive = true } = {}) {
        return clone(db.templates.filter((item) => includeInactive || item.isActive));
      },
      async findById(id) {
        return clone(db.templates.find((item) => item.id === id) || null);
      },
      async setActive(id, isActive) {
        const row = db.templates.find((item) => item.id === id);
        if (!row) return null;
        row.isActive = Boolean(isActive);
        row.updatedAt = now();
        await persist();
        return clone(row);
      },
      async count() {
        return db.templates.length;
      },
      async countActive() {
        return db.templates.filter((item) => item.isActive).length;
      }
    },

    uploads: {
      async create(data) {
        const row = { id: crypto.randomUUID(), createdAt: now(), ...data };
        db.uploads.push(row);
        await persist();
        return clone(row);
      },
      async findById(id) {
        return clone(db.uploads.find((item) => item.id === id) || null);
      },
      async listByUser(userId, { take = 60 } = {}) {
        return clone(db.uploads.filter((item) => item.userId === userId).sort(byDateDesc).slice(0, take));
      },
      async listByProject(projectId) {
        return clone(db.uploads.filter((item) => item.projectId === projectId));
      },
      async countByUser(userId) {
        return db.uploads.filter((item) => item.userId === userId).length;
      },
      async remove(id) {
        const index = db.uploads.findIndex((item) => item.id === id);
        if (index === -1) return false;
        db.uploads.splice(index, 1);
        await persist();
        return true;
      },
      async count() {
        return db.uploads.length;
      }
    }
  };

  return store;
}
