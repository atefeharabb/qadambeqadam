import { asyncHandler, badRequest, notFound } from "../utils/errors.js";
import * as projectService from "../services/project.service.js";
import * as generateService from "../services/generate.service.js";

export const create = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.store, req.user, req.body);
  res.status(201).json({ success: true, project });
});

export const list = asyncHandler(async (req, res) => {
  const projects = await projectService.listProjects(req.store, req.user);
  res.setHeader("Cache-Control", "no-store");
  res.json({ success: true, count: projects.length, projects });
});

export const detail = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectDetails(req.store, req.user, req.params.id);
  res.setHeader("Cache-Control", "no-store");
  res.json({ success: true, project });
});

export const update = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.store, req.user, req.params.id, req.body);
  res.json({ success: true, project });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await projectService.deleteProject(req.store, req.storage, req.user, req.params.id);
  res.json({ success: true, ...result });
});

export const generate = asyncHandler(async (req, res) => {
  const project = await projectService.getOwnedProject(req.store, req.user, req.params.id);
  const result = await generateService.generateProject({
    store: req.store,
    storage: req.storage,
    user: req.user,
    project,
    templateId: req.body.templateId,
    reason: req.body.reason || "generate"
  });
  res.status(201).json({ success: true, version: result.version, ...result });
});

export const preview = asyncHandler(async (req, res) => {
  const result = await generateService.getPreview(req.store, req.user, req.params.id);
  res.setHeader("Cache-Control", "no-store");
  res.json({ success: true, ...result });
});

export const downloadHtml = asyncHandler(async (req, res) => {
  const result = await generateService.getHtmlDownload(req.store, req.user, req.params.id);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="index.html"');
  res.setHeader("X-Site-Version", String(result.version));
  res.setHeader("Cache-Control", "no-store");
  res.send(result.html);
});

export const downloadZip = asyncHandler(async (req, res) => {
  const result = await generateService.getZipDownload(req.store, req.storage, req.user, req.params.id);
  res.setHeader("Content-Type", "application/zip");
  res.setHeader("Content-Disposition", `attachment; filename="qadam-site-v${result.version}.zip"`);
  res.setHeader("Content-Length", String(result.buffer.length));
  res.setHeader("Cache-Control", "no-store");
  res.send(result.buffer);
});

export const updateAndRegenerate = asyncHandler(async (req, res) => {
  const project = await projectService.getOwnedProject(req.store, req.user, req.params.id);
  const body = req.body || {};
  if (body.data || body.templateId || body.projectName || body.businessType || body.description !== undefined) {
    await projectService.updateProject(req.store, req.user, project.id, {
      ...body,
      data: body.data
    });
  }
  const fresh = await projectService.getOwnedProject(req.store, req.user, project.id);
  const result = await generateService.generateProject({
    store: req.store,
    storage: req.storage,
    user: req.user,
    project: fresh,
    templateId: body.templateId,
    reason: "update"
  });
  res.status(201).json({ success: true, version: result.version, ...result });
});

export const regenerate = asyncHandler(async (req, res) => {
  const project = await projectService.getOwnedProject(req.store, req.user, req.params.id);
  const result = await generateService.generateProject({
    store: req.store,
    storage: req.storage,
    user: req.user,
    project,
    templateId: req.body.templateId,
    reason: "regenerate"
  });
  res.status(201).json({ success: true, version: result.version, ...result });
});

export const versions = asyncHandler(async (req, res) => {
  const list = await projectService.listVersions(req.store, req.user, req.params.id);
  res.json({ success: true, versions: list });
});

export const restore = asyncHandler(async (req, res) => {
  const project = await projectService.getOwnedProject(req.store, req.user, req.params.id);
  const version = Number(req.params.version);
  if (!Number.isInteger(version) || version < 1) throw badRequest("شمارهٔ نسخه معتبر نیست.");
  const result = await generateService.restoreVersion({
    store: req.store,
    storage: req.storage,
    user: req.user,
    project,
    version
  });
  res.status(201).json({ success: true, ...result });
});

export const exportFile = asyncHandler(async (req, res) => {
  const project = await projectService.getOwnedProject(req.store, req.user, req.params.id);
  const website = await generateService.getLatestOrThrow(req.store, project.id);
  if (!website.filePath) throw notFound("فایلی برای این پروژه ثبت نشده است.");
  res.json({ success: true, version: website.version, filePath: website.filePath, zipPath: website.zipPath });
});
