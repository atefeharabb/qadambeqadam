/* لایهٔ دادهٔ PostgreSQL با Prisma — همان اینترفیس JsonStore */

export async function createPrismaStore() {
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();

  const store = {
    kind: "prisma",
    prisma,

    users: {
      create: (data) => prisma.user.create({ data }),
      findById: (id) => prisma.user.findUnique({ where: { id } }),
      findByEmail: (email) =>
        prisma.user.findUnique({ where: { email: String(email || "").toLowerCase() } }),
      update: (id, patch) => prisma.user.update({ where: { id }, data: patch }),
      list: ({ take = 50, skip = 0, search = "" } = {}) =>
        prisma.user.findMany({
          where: search
            ? {
                OR: [
                  { name: { contains: search, mode: "insensitive" } },
                  { email: { contains: search, mode: "insensitive" } }
                ]
              }
            : {},
          orderBy: { createdAt: "desc" },
          take,
          skip
        }),
      count: () => prisma.user.count(),
      countByRole: (role) => prisma.user.count({ where: { role } })
    },

    projects: {
      create: (data) => prisma.project.create({ data }),
      findById: (id) => prisma.project.findUnique({ where: { id } }),
      listByUser: (userId, { take = 50, skip = 0 } = {}) =>
        prisma.project.findMany({ where: { userId }, orderBy: { updatedAt: "desc" }, take, skip }),
      listAll: ({ take = 50, skip = 0 } = {}) =>
        prisma.project.findMany({ orderBy: { createdAt: "desc" }, take, skip }),
      countByUser: (userId) => prisma.project.count({ where: { userId } }),
      count: () => prisma.project.count(),
      update: (id, patch) => prisma.project.update({ where: { id }, data: patch }),
      remove: async (id) => {
        await prisma.project.delete({ where: { id } });
        return true;
      }
    },

    projectData: {
      get: (projectId) => prisma.projectData.findUnique({ where: { projectId } }),
      upsert: (projectId, payload) =>
        prisma.projectData.upsert({
          where: { projectId },
          create: { projectId, ...payload },
          update: payload
        })
    },

    websites: {
      create: (data) => prisma.generatedWebsite.create({ data }),
      latest: (projectId) =>
        prisma.generatedWebsite.findFirst({ where: { projectId }, orderBy: { version: "desc" } }),
      findByVersion: (projectId, version) =>
        prisma.generatedWebsite.findUnique({ where: { projectId_version: { projectId, version } } }),
      listByProject: (projectId, { take = 50 } = {}) =>
        prisma.generatedWebsite.findMany({ where: { projectId }, orderBy: { version: "desc" }, take }),
      maxVersion: async (projectId) => {
        const row = await prisma.generatedWebsite.findFirst({
          where: { projectId },
          orderBy: { version: "desc" },
          select: { version: true }
        });
        return row ? row.version : 0;
      },
      count: () => prisma.generatedWebsite.count()
    },

    revisions: {
      create: (data) => prisma.projectRevision.create({ data }),
      listByProject: (projectId, { take = 50 } = {}) =>
        prisma.projectRevision.findMany({ where: { projectId }, orderBy: { version: "desc" }, take }),
      findByVersion: (projectId, version) =>
        prisma.projectRevision.findUnique({ where: { projectId_version: { projectId, version } } })
    },

    usage: {
      log: (data) => prisma.usageLog.create({ data }),
      list: ({ take = 100, skip = 0, action } = {}) =>
        prisma.usageLog.findMany({
          where: action ? { action } : {},
          orderBy: { createdAt: "desc" },
          take,
          skip
        }),
      count: () => prisma.usageLog.count(),
      countByAction: async () => {
        const rows = await prisma.usageLog.groupBy({ by: ["action"], _count: { _all: true } });
        const out = {};
        for (const row of rows) out[row.action] = row._count._all;
        return out;
      }
    },

    templates: {
      upsertMany: async (list) => {
        for (const template of list) {
          await prisma.template.upsert({
            where: { id: template.id },
            create: template,
            update: {
              name: template.name,
              slug: template.slug,
              category: template.category,
              description: template.description,
              configuration: template.configuration
            }
          });
        }
        return list.length;
      },
      list: ({ includeInactive = true } = {}) =>
        prisma.template.findMany({ where: includeInactive ? {} : { isActive: true }, orderBy: { name: "asc" } }),
      findById: (id) => prisma.template.findUnique({ where: { id } }),
      setActive: (id, isActive) => prisma.template.update({ where: { id }, data: { isActive } }),
      count: () => prisma.template.count(),
      countActive: () => prisma.template.count({ where: { isActive: true } })
    },

    uploads: {
      create: (data) => prisma.upload.create({ data }),
      findById: (id) => prisma.upload.findUnique({ where: { id } }),
      listByUser: (userId, { take = 60 } = {}) =>
        prisma.upload.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take }),
      listByProject: (projectId) => prisma.upload.findMany({ where: { projectId } }),
      countByUser: (userId) => prisma.upload.count({ where: { userId } }),
      remove: async (id) => {
        await prisma.upload.delete({ where: { id } });
        return true;
      },
      count: () => prisma.upload.count()
    },

    async disconnect() {
      await prisma.$disconnect();
    }
  };

  return store;
}
