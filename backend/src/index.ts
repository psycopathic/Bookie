import app from "./app.js";
import dotenv from "dotenv";
import logger from "./utils/logger.js";

dotenv.config();

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "0.0.0.0";

app.listen(Number(PORT), HOST, () => {
  logger.info(`Server is running on http://${HOST}:${PORT}`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
  logger.info(`Android emulator use: http://10.0.2.2:${PORT}/api`);
});
