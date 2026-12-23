import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = Number(process.env.PORT) || 5001;
const MONGO_URI = process.env.MONGO_URI || "";

const startServer = async (): Promise<void> => {
  try {
    if (MONGO_URI) {
      await connectDB(MONGO_URI);
    } else {
      console.warn("MONGO_URI empty — starting without DB (deploy/VPS pending)");
    }

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();