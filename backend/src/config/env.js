const path = require("path");

const DEFAULT_PORT = 5000;
const PROJECT_ROOT = path.resolve(__dirname, "../../..");
const FRONTEND_PUBLIC_DIR = path.join(PROJECT_ROOT, "frontend", "public");

function getPort() {
  return Number(process.env.PORT) || DEFAULT_PORT;
}

function getAppBaseUrl() {
  const configured = process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return `http://localhost:${getPort()}`;
}

module.exports = {
  PROJECT_ROOT,
  FRONTEND_PUBLIC_DIR,
  getPort,
  getAppBaseUrl,
};
