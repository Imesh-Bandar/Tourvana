import express from "express";
import dbconnection from "./src/config/DBConnection.js";
import dotenv from "dotenv";

dotenv.config();
const app = express();

const PORT = process.env.PORT || 8085;

app.get("/", (req, res) => {
  res.send("Welcome to the Tourvana backend API!");
});

app.listen(PORT, async () => {
  //database connection
  await dbconnection();
  console.log(`Tourvana backend server is running at http://localhost:${PORT}`);
});
