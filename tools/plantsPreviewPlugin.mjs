import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
export const PREFIX = "/__plants-local-preview/";
const hash = b => crypto.createHash("sha256").update(b).digest("hex");
const loopback = host => ["127.0.0.1", "localhost", "::1", "[::1]", "::ffff:127.0.0.1"].includes(host);

export function readPreview(root) {
  if (!root) throw new Error("PLANTS_PREVIEW_ROOT is required");
  root = path.resolve(root);
  const read = (relative, limit) => {
    if (relative.includes("\\") || path.isAbsolute(relative) || relative.split("/").includes("..")) throw new Error("Preview path refused");
    const target = path.resolve(root, relative);
    if (path.relative(root, fs.realpathSync(target)).replaceAll("\\", "/") !== relative
        || fs.lstatSync(target).isSymbolicLink() || fs.statSync(target).size > limit) throw new Error("Preview boundary refused");
    return fs.readFileSync(target);
  };
  const scope = JSON.parse(read("scope.json", 1024));
  if (scope.schemaVersion !== 1 || scope.mode !== "LOCAL_SYNTHETIC_ONLY") throw new Error("Local publisher scope required");
  const pointer = JSON.parse(read("public/current.json", 8192));
  if (!/^catalog\/r\d+-[a-f0-9]{64}\.json$/.test(pointer.catalog?.path)) throw new Error("Invalid preview pointer");
  const bytes = read("public/" + pointer.catalog.path, 5 * 1024 * 1024);
  if (hash(bytes) !== pointer.catalog.sha256) throw new Error("Preview catalog hash mismatch");
  const catalog = JSON.parse(bytes);
  if (catalog.schemaVersion !== 1 || catalog.gallery !== "plants" || catalog.assetCount !== 5
      || catalog.assets?.length !== 5 || catalog.catalogRevision !== pointer.catalogRevision) throw new Error("Exactly five preview assets required");
  const files = new Map(), ids = new Set(), shas = new Set();
  const assets = catalog.assets.map(asset => {
    const d = asset.delivery;
    if (!Number.isSafeInteger(asset.id) || asset.id < 1 || ids.has(asset.id) || shas.has(asset.sha256)
        || !/^[a-f0-9]{64}$/.test(asset.sha256) || !/^[^/\\\x00-\x1f]+\.jpe?g$/i.test(asset.originalName)
        || !/^derived\/[a-f0-9]{64}\.webp$/.test(d?.path) || !/^[a-f0-9]{64}$/.test(d.sha256)
        || !Number.isSafeInteger(d.width) || !Number.isSafeInteger(d.height)
        || d.width < 1 || d.height < 1 || d.width > 1024 || d.height > 1024
        || d.mime !== "image/webp" || d.orientationNormalized !== true) throw new Error("Preview asset refused");
    ids.add(asset.id); shas.add(asset.sha256);
    const blob = read("public/" + d.path, 20 * 1024 * 1024);
    if (hash(blob) !== d.sha256 || blob.length !== d.bytes) throw new Error("Preview image hash mismatch");
    files.set(PREFIX + d.path, { type: "image/webp", body: blob });
    return { id: asset.id, sha256: asset.sha256, originalName: asset.originalName, delivery: { ...d } };
  }).sort((a,b) => a.id - b.id);
  const publicCatalog = { schemaVersion: 1, gallery: "plants", catalogRevision: catalog.catalogRevision, assetCount: 5, assets };
  files.set(PREFIX + "catalog.json", { type: "application/json", body: Buffer.from(JSON.stringify(publicCatalog)) });
  const photos = assets.map(a => Object.freeze({
    path: a.delivery.path, width: a.delivery.width, height: a.delivery.height,
    collection: "plants", city: "Plants", title: a.originalName,
    photographer: "Owner-provided collection", attribution: "Private owner collection",
    source: PREFIX + a.delivery.path, license: "Local preview", licenseURL: PREFIX + "catalog.json",
    sha256: a.sha256, localPreview: true,
  }));
  return { photos: Object.freeze(photos), files };
}

export function plantsPreviewPlugin({ enabled = false, root } = {}) {
  const snapshot = enabled ? readPreview(root) : { photos: [], files: new Map() };
  return {
    name: "plants-loopback-preview",
    config: () => ({ define: { __PLANTS_LOCAL_PREVIEW__: JSON.stringify(snapshot.photos) },
      ...(enabled ? { server: { host: "127.0.0.1" } } : {}) }),
    configResolved(config) {
      if (enabled && !loopback(config.server.host)) throw new Error("Plants preview requires a loopback server");
    },
    configureServer(server) {
      if (!enabled) return;
      server.middlewares.use((req,res,next) => {
        let url;
        try { url = new URL(req.url, "http://" + req.headers.host); } catch { res.writeHead(400).end(); return; }
        if (!url.pathname.startsWith(PREFIX)) return next();
        if (!loopback(url.hostname) || !loopback(req.socket.remoteAddress)) { res.writeHead(403).end(); return; }
        if (!["GET","HEAD"].includes(req.method)) { res.writeHead(405).end(); return; }
        const file = snapshot.files.get(url.pathname);
        if (!file) { res.writeHead(404).end(); return; }
        res.setHeader("Content-Type", file.type);
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.writeHead(200).end(req.method === "HEAD" ? undefined : file.body);
      });
    },
  };
}
