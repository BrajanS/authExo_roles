import express from "express";
import { connectMDB } from "./connection/connectMongoDb.js";
import route from "./routes/router.js";
import cookieParser from "cookie-parser";

const app = express();
const port = 3000;

app.use(express.json());
app.use(cookieParser());

app.use("/", route);

app.listen(port, async () => {
  await connectMDB();
  console.info(`Server is running at: http://localhost:${port}`);
});
