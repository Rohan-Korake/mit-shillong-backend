import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/database.js";

dotenv.config({
  path: "./.env",
});

const port = process.env.PORT || 5500;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Listening Port ${port} ..... `);
    });
  })
  .catch((err) => {
    console.log("Something went wrong can't able to connect DB");
  });
