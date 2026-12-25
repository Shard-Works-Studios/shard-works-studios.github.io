/*
 * Shard Works Studios — downloads hub.
 *
 * Every product card is driven by the PRODUCTS list below. To add a product or
 * point one at a different repo, edit this list (and add a matching card with
 * the same data-product id in index.html). Only list PUBLIC release repos here.
 */
const PRODUCTS = [
  {
    id: "offbrand",
    repo: "Shard-Works-Studios/Off-Brand-Stream-Tools-Releases",
    // Only releases whose tag starts with this prefix count (they are pre-releases).
    tagPrefix: "broadcaster-alpha-",
    // Download buttons, in display order. The first one that exists is styled primary.
    downloads: [
      { platform: "linux", label: "Download for Linux", meta: "AppImage · x86_64", match: /\.AppImage$/i },
      { platform: "windows", label: "Download for Windows", meta: "Installer", match: /\.(exe|msi)$/i },
      { platform: "macos", label: "Download for macOS", meta: ".dmg", match: /\.(dmg|pkg)$/i },
    ],
    // Platform whose checksum is shown (falls back to the first available download).
    checksumPlatform: "linux",
  },
  {
    id: "shardfall",
    repo: "Shard-Works-Studios/Shardfall-Releases",
    tagPrefix: "v",
    downloads: [
      { platform: "windows", label: "Launcher for Windows", meta: ".exe", match: /^ShardfallLauncher\.exe$/i },
      { platform: "linux", label: "Launcher for Linux", meta: "x86_64", match: /^ShardfallLauncher\.x86_64$/i },
    ],
    checksumPlatform: "windows",
  },
  {
    id: "chatterbox",
    repo: "Shard-Works-Studios/Off-Brand-Stream-Tools-Releases",
    tagPrefix: "chatterbox-",
    downloads: [
      { platform: "linux", label: "Download for Linux", meta: "AppImage · x86_64", match: /^Chatterbox-.*\.AppImage$/i },
    ],
    checksumPlatform: "linux",
  },
];

const API = "https://api.github.com/repos/";

/* ---------- helpers ---------- */

const $ = (root, sel) => root.querySelector(sel);

function versionOf(tag) {
  const m = String(tag).match(/(\d+(?:\.\d+)*)/);
  return m ? m[1].split(".").map(Number) : [];
}

function compareVersions(a, b) {
  const va = versionOf(a);
  const vb = versionOf(b);
  for (let i = 0; i < Math.max(va.length, vb.length); i++) {
    const d = (va[i] || 0) - (vb[i] || 0);
    if (d) return d;
  }
  return 0;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "—";
  const mb = bytes / (1024 * 1024);
  return mb >= 1024 ? (mb / 1024).toFixed(2) + " GB" : mb.toFixed(1) + " MB";
}

function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function releasesUrl(repo) {
  return "https://github.com/" + repo + "/releases";
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

/* Pick the newest published release for this product (pre-releases included). */
function pickRelease(product, releases) {
  const candidates = releases
    .filter((r) => !r.draft && String(r.tag_name).startsWith(product.tagPrefix))
    .filter((r) => product.downloads.some((d) => (r.assets || []).some((a) => d.match.test(a.name))));
  candidates.sort((a, b) => compareVersions(b.tag_name, a.tag_name));
  return candidates[0] || null;
}

/* ---------- rendering ---------- */

const DOWNLOAD_ICON =
  '<svg class="btn-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M4 15.5h12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function makeButton(download, asset, primary, split) {
  const a = document.createElement("a");
  a.className = "btn" + (primary ? " btn-primary" : "");
  a.dataset.platform = download.platform;
  a.href = asset.browser_download_url;
  a.innerHTML = DOWNLOAD_ICON + '<span data-label></span><span class="btn-meta"></span>';
  $(a, "[data-label]").textContent = download.label;
  $(a, ".btn-meta").textContent = download.meta;
  return a;
}

function setText(card, field, value) {
  const el = $(card, '[data-field="' + field + '"]');
  if (el) el.textContent = value;
}

function render(card, product, release) {
  const found = [];
  for (const d of product.downloads) {
    const asset = (release.assets || []).find((a) => d.match.test(a.name) && a.state === "uploaded");
    if (asset) found.push({ download: d, asset });
  }
  if (!found.length) return false;

  const actions = $(card, '[data-field="actions"]');
  const split = found.length > 1;
  actions.classList.toggle("actions-split", split);
  actions.replaceChildren(...found.map((f, i) => makeButton(f.download, f.asset, i === 0, split)));

  setText(card, "version", "v" + (versionOf(release.tag_name).join(".") || release.tag_name));
  setText(card, "date", formatDate(release.published_at));
  setText(card, "channel", release.prerelease ? "Alpha" : "Stable");

  const sizeEl = $(card, '[data-field="size"]');
  if (sizeEl) sizeEl.textContent = formatBytes(found[0].asset.size);
  for (const f of found) setText(card, "size-" + f.download.platform, formatBytes(f.asset.size));

  const checksumBox = $(card, '[data-field="checksum"]');
  const chosen = found.find((f) => f.download.platform === product.checksumPlatform) || found[0];
  const digest = chosen.asset.digest && chosen.asset.digest.startsWith("sha256:") ? chosen.asset.digest.slice(7) : null;
  if (checksumBox) {
    checksumBox.hidden = !digest;
    if (digest) {
      $(checksumBox, '[data-field="sha"]').textContent = digest;
      const label = $(checksumBox, ".checksum-label");
      if (label && found.length > 1) {
        label.textContent = "SHA-256 · " + chosen.download.platform.slice(0, 3).replace(/^./, (c) => c.toUpperCase());
      }
    }
  }
  return true;
}

/* If live data can't be loaded, keep the built-in links but make sure the
 * main button still leads somewhere useful when it points at a stale file. */
function fallback(card, product) {
  setText(card, "status", "");
  const releases = $(card, '[data-field="releases"]');
  if (releases) releases.href = releasesUrl(product.repo);
}

async function hydrate(product) {
  const card = document.querySelector('[data-product="' + product.id + '"]');
  if (!card) return;
  try {
    const releases = await fetchJson(API + product.repo + "/releases?per_page=30");
    const release = pickRelease(product, releases);
    if (!release || !render(card, product, release)) throw new Error("no matching release");
    setText(card, "status", "Live from GitHub");
  } catch (err) {
    fallback(card, product);
  }
}

/* ---------- copy buttons ---------- */

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  ta.remove();
}

document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-copy]");
  if (!btn) return;
  const code = btn.parentElement.querySelector("code");
  if (!code) return;
  try {
    await copyText(code.textContent.trim());
    btn.textContent = "Copied";
    btn.dataset.copied = "";
  } catch {
    btn.textContent = "Select & copy";
  }
  setTimeout(() => {
    btn.textContent = "Copy";
    delete btn.dataset.copied;
  }, 1800);
});

/* ---------- start ---------- */

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

PRODUCTS.forEach(hydrate);
