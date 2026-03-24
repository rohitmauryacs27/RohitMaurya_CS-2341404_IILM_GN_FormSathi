require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { configureDnsAndDispatcher } = require("./config/dnsDispatcher");
const { FRONTEND_PUBLIC_DIR } = require("./config/env");
const { testDatabaseConnection } = require("./config/supabaseClients");

const pageRoutes = require("./routes/pageRoutes");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const documentRoutes = require("./routes/documentRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const eligibilityRoutes = require("./routes/eligibilityRoutes");
const internationalOpportunitiesRoutes = require("./routes/internationalOpportunitiesRoutes");

configureDnsAndDispatcher();

const app = express();
app.use(cors());
app.use(express.json({ limit: "20mb" }));
app.use(express.static(FRONTEND_PUBLIC_DIR));

app.use(pageRoutes);
app.use(authRoutes);
app.use(profileRoutes);
app.use(dashboardRoutes);
app.use(documentRoutes);
app.use(applicationRoutes);
app.use(eligibilityRoutes);
app.use(internationalOpportunitiesRoutes);

testDatabaseConnection();

module.exports = app;
