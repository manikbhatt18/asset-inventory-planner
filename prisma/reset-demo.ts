import { disconnect, seedDatabase } from "./seed";

seedDatabase()
  .then(() => console.log("Demo data reset successfully."))
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(disconnect);
