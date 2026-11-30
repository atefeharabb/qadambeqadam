/* ساخت بستهٔ ZIP سایت — JSZip از بیرون تزریق می‌شود تا در مرورگر و Node یکی باشد */

import { siteFileList, siteReadme } from "./generate.js";

export async function buildSiteZip(site, project, JSZipImpl, branding) {
  if (!JSZipImpl) throw new Error("JSZip در دسترس نیست.");
  const zip = new JSZipImpl();
  for (const file of siteFileList(site)) {
    zip.file(file.path, file.content);
  }
  for (const image of site.images || []) {
    if (image.base64) zip.file(`images/${image.name}`, image.base64, { base64: true });
  }
  zip.file("README.txt", siteReadme(site, project, branding));
  return zip;
}

export async function buildSiteZipBlob(site, project, JSZipImpl, branding = {}) {
  const zip = await buildSiteZip(site, project, JSZipImpl, branding);
  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
  return blob;
}

export async function buildSiteZipBuffer(site, project, JSZipImpl, branding = {}) {
  const zip = await buildSiteZip(site, project, JSZipImpl, branding);
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } });
}
