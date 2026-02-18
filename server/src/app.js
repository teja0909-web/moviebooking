const express = require("express");
const cors = require("cors");
const bookingRoutes = require("./routes/bookingRoutes");
const authRoutes = require("./routes/authRoutes");
const movieRoutes = require("./routes/movieRoutes");
const theatreRoutes = require("./routes/theatreRoutes");
const showtimeRoutes = require("./routes/showtimeRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();

const knownOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://moviesbyvivek-mern.vercel.app",
  "https://moviesbyvivek-mern-kxk35eamu-yarra-viveks-projects.vercel.app",
  "https://moviesbyvivek-mern-git-main-yarra-viveks-projects.vercel.app",
  "https://moviesbyvivek-mern-gfiy25pjb-yarra-viveks-projects.vercel.app",
  "https://*.vercel.app",
];
const envOrigins = [process.env.CLIENT_URLS, process.env.CLIENT_URL]
  .filter(Boolean)
  .flatMap((value) => value.split(","))
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = [...new Set([...knownOrigins, ...envOrigins])];
const normalizedAllowedOrigins = allowedOrigins.map((origin) =>
  origin.toLowerCase()
);

function toWildcardRegex(originPattern) {
  if (!originPattern.includes("*")) return null;
  const escapedPattern = originPattern.replace(
    /[-/\\^$+?.()|[\]{}]/g,
    "\\$&"
  );
  const regexPattern = `^${escapedPattern.replace(/\\\*/g, ".*")}$`;
  return new RegExp(regexPattern, "i");
}

const wildcardOriginRegexes = allowedOrigins
  .map((origin) => toWildcardRegex(origin))
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (normalizedAllowedOrigins.includes(origin.toLowerCase())) {
      return callback(null, true);
    }
    if (wildcardOriginRegexes.some((pattern) => pattern.test(origin))) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/theatres", theatreRoutes);
app.use("/api/showtimes", showtimeRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);

app.use(errorHandler);

module.exports = app;
