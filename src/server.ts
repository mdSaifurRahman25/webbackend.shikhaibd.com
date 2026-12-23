import { env } from "./config/env.js";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const startServer = async (): Promise<void> => {
  try {
    if (env.MONGO_URI) {
      await connectDB(env.MONGO_URI);
    } else {
      console.warn("MONGO_URI empty - starting without DB (deploy/VPS pending)");
    }

    app.listen(env.PORT, () => {
      console.log(`webbackend.shikhaibd.com running on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
