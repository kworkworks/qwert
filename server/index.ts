import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { initializeDatabase } from "./db";
import { MigrationService } from "./migration-service";
import { config } from './config';
import * as fs from 'fs';
import * as path from 'path';


try {
  const envPath = path.resolve('.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const envVars = envContent.split('\n').filter(Boolean);
    
    for (const line of envVars) {
      const [key, value] = line.split('=');
      if (key && value) {
        process.env[key.trim()] = value.trim();
      }
    }
    
    log('Переменные окружения загружены из .env файла');
  }
} catch (error) {
  log('Ошибка при загрузке .env файла: ' + error);
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  
  if (process.env.USE_DATABASE === 'true' || config.USE_DATABASE) {
    try {
      log("Инициализация базы данных PostgreSQL...");
      await initializeDatabase();
      log("База данных успешно инициализирована");
      
      // Запускаем миграцию данных для админ-панели
      try {
        await MigrationService.runAllMigrations();
        console.log("Инициализированы автоматические процессы для базы данных");
      } catch (error) {
        console.error("Ошибка при миграции данных:", error);
      }
    } catch (error) {
      log("Ошибка при инициализации базы данных: " + error);
    }
  } else {
    log("Работа с in-memory хранилищем (без базы данных)");
  }

  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    // Log the error instead of throwing it
    console.error("Server error:", err);
  });

  
  
  
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  
  
  
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
