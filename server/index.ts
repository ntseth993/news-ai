import express from "express";
import session from "express-session";
import cors from "cors";
import ConnectPgSimple from "connect-pg-simple";
import { pool } from "./db.js";
import { apiRouter } from "./routes.js";

const app = express();
const PORT = 3001;
const PgSession = ConnectPgSimple(session);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));

app.use(
  session({
    store: new PgSession({ pool, createTableIfMissing: true }),
    secret: process.env.SESSION_SECRET || "studio-ai-secret-key-2024",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

app.use("/api", apiRouter);

app.listen(PORT, "localhost", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
