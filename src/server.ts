import "dotenv/config";
import { runMigrations } from "./shared/db/migrations";
import {app} from "./app";

const PORT = process.env.PORT || 3000;

runMigrations();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

