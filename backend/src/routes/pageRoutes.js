const express = require("express");
const path = require("path");
const { FRONTEND_PUBLIC_DIR } = require("../config/env");

const router = express.Router();

function sendPage(res, fileName) {
  res.sendFile(path.join(FRONTEND_PUBLIC_DIR, fileName));
}

router.get("/", (_req, res) => sendPage(res, "index.html"));
router.get("/eligibility", (_req, res) => sendPage(res, "eligibility.html"));
router.get("/login", (_req, res) => sendPage(res, "login.html"));
router.get("/signup", (_req, res) => sendPage(res, "signup.html"));
router.get("/dashboard", (_req, res) => sendPage(res, "dashboard.html"));
router.get("/international-opportunities", (_req, res) =>
  sendPage(res, "international-opportunities.html")
);

module.exports = router;
