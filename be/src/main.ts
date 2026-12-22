import { loadConfig } from './config';
import { createMailer } from './mailer';
import { createApp } from './server';

const config = loadConfig(process.env);
const server = createApp({ config, mailer: createMailer(config, console.log) });

server.listen(config.port, () => {
  const mode = config.smtp ? 'smtp' : 'log only';
  const scanning = config.clamd ? 'on' : 'OFF';
  console.log(
    `enquiry sender listening on ${String(config.port)} (${mode}, virus scan ${scanning})`,
  );
});

// Let a request in progress finish when the container is stopped.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
