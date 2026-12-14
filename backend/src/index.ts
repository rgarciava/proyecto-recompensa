import 'dotenv/config';
import { createApp } from './app';
import { createDatabase, initializeDatabase } from './database/db';
import { createUserTable } from './models/user';
import { createTaskTable } from './models/task';
import { createRewardTable } from './models/reward';
import { createBadgeTables, seedBadgeDefinitions } from './models/badge';

const db = createDatabase();
initializeDatabase(db);
createUserTable(db);
createTaskTable(db);
createRewardTable(db);
createBadgeTables(db);
seedBadgeDefinitions(db);

const port = Number(process.env.PORT ?? 3000);
const server = createApp(db).listen(port, () => {
  process.stdout.write(`API listening on port ${port}\n`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
