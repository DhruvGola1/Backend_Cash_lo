// import express from "express";
// import cookieParser from "cookie-parser";
// import web from "./routes/web.js";
// import cors from "cors";
// import connectDB from "./config/connectDB.js";
// import dotenv from "dotenv";
// dotenv.config();
// import redis from "./config/redis.js";

// const app = express();

// app.use(cookieParser());
// const port = process.env.PORT || 4000;
// const URL = process.env.URL;
// app.use(
//   cors({
//     origin: "http://localhost:3000",
//     methods: ["GET", "POST", "PUT", "DELETE"],
//     credentials: true,
//   }),
// );
// app.use(express.json()); // REQUIRED
// app.use(express.urlencoded({ extended: true }));
// connectDB(URL);
// app.use("/", web);

// app.listen(port, () => {
//   console.log(`Your server is listening at http://localhost:${port}`);
// });

// app.js — clean version, no dotenv needed
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./config/connectDB.js";
import web from "./routes/web.js";

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  }),
);

const port = process.env.PORT || 4000;
const URL = process.env.URL;

connectDB(URL);
app.use("/", web);

app.listen(port, () => {
  console.log(`Your server is listening at http://localhost:${port}`);
});
