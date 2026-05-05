import express from "express";
import cors from "cors";
import { chatRouter } from "./routes.js";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use("/api", chatRouter);

app.listen(PORT, "localhost", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
