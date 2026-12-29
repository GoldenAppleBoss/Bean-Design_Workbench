// Keep the existing command usable with the updated inspector builder.
const path = require("node:path");
require("node:child_process").execFileSync(
  process.env.PYTHON || "python",
  [path.join(__dirname, "motion.py"), process.argv[2]],
  { stdio: "inherit" },
);
