#!/usr/bin/env node

/**
 * SADAA-DENTAL — Antigravity Brain Data Extractor
 *
 * Reads all files from your Antigravity brain workspace and
 * outputs a single structured JSON file with all your service data.
 *
 * Usage:
 *   node scripts/extract-antigravity-data.js
 *
 * Output:
 *   sadaa-services-data.json  ← all your service info extracted and organized
 */

const fs = require("fs");
const path = require("path");

const BRAIN_PATH =
  "/Users/apple/.gemini/antigravity/brain/0783618d-48ee-4a5b-aff0-9f8a435f6ca7";
const OUTPUT_FILE = path.join(__dirname, "..", "sadaa-services-data.json");

const SUPPORTED_EXTENSIONS = [
  ".txt",
  ".md",
  ".json",
  ".html",
  ".csv",
  ".yaml",
  ".yml",
  ".xml",
];

function readFilesRecursively(dir) {
  const result = [];

  if (!fs.existsSync(dir)) {
    console.error(`❌ Path not found: ${dir}`);
    console.error(
      "   Make sure you are running this on your Mac (not a remote server)."
    );
    process.exit(1);
  }

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      result.push(...readFilesRecursively(fullPath));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();

      if (SUPPORTED_EXTENSIONS.includes(ext)) {
        try {
          const content = fs.readFileSync(fullPath, "utf-8");
          result.push({
            fileName: entry.name,
            filePath: fullPath,
            extension: ext,
            sizeBytes: fs.statSync(fullPath).size,
            lastModified: fs.statSync(fullPath).mtime.toISOString(),
            content: content,
          });
        } catch (err) {
          console.warn(`⚠️  Could not read ${entry.name}: ${err.message}`);
        }
      }
    }
  }

  return result;
}

function extractKeyTopics(files) {
  const SADAA_KEYWORDS = [
    "service",
    "offre",
    "prix",
    "pack",
    "forfait",
    "patient",
    "dentiste",
    "cabinet",
    "seo",
    "google",
    "whatsapp",
    "avis",
    "reputation",
    "local",
    "algerie",
    "marketing",
    "prestation",
    "résultat",
    "garantie",
    "témoignage",
  ];

  const serviceFiles = files.filter((f) => {
    const text = (f.content + f.fileName).toLowerCase();
    return SADAA_KEYWORDS.some((kw) => text.includes(kw));
  });

  return serviceFiles;
}

// Main execution
console.log("🔍 Reading Antigravity brain files...\n");

const allFiles = readFilesRecursively(BRAIN_PATH);
console.log(`✅ Found ${allFiles.length} readable file(s)\n`);

const serviceRelatedFiles = extractKeyTopics(allFiles);
console.log(
  `📋 ${serviceRelatedFiles.length} file(s) are related to SADAA services\n`
);

const output = {
  extractedAt: new Date().toISOString(),
  brainPath: BRAIN_PATH,
  totalFilesFound: allFiles.length,
  serviceRelatedFilesCount: serviceRelatedFiles.length,
  allFiles: allFiles.map((f) => ({
    fileName: f.fileName,
    lastModified: f.lastModified,
    sizeBytes: f.sizeBytes,
    preview: f.content.slice(0, 300) + (f.content.length > 300 ? "..." : ""),
  })),
  serviceRelatedFiles: serviceRelatedFiles,
};

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2), "utf-8");

console.log(`\n✅ Done! Data saved to: sadaa-services-data.json`);
console.log(`   → Claude Code can now read all your service information.`);
console.log(
  `   → Open this project in Claude Code and ask it to use 'sadaa-services-data.json'\n`
);
