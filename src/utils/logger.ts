import pino from "pino";

const levels = {
  trace: 10,
  debug: 20,
  info: 30,
  warn: 40,
  error: 50,
  fatal: 60,
};

const logger = pino({
  transport: {
    target: "pino-pretty",
    options: { colorize: true, ignore: "pid, hostname" },
  },
  customLevels: levels,
  useOnlyCustomLevels: true,
});

export default logger;
