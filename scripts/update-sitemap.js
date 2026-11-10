const { execSync } = require("child_process");

function run(cmd) {
  try {
    execSync(cmd, { stdio: "inherit" });
  } catch (err) {
    console.error(`Error running command: ${cmd}`);
    throw err;
  }
}

try {
  console.log("=== Step 1: Generate sitemap ===");
  run("node scripts/generateContentIds.js");

  console.log("=== Step 2: Stage sitemap files ===");
  run("git add public/sitemap*.xml");

  console.log("=== Step 3: Commit sitemap (if changes) ===");
  const commitMessage = `Update sitemap: ${new Date().toISOString().slice(0, 10)}`;
  try {
    run(`git commit -m "${commitMessage}"`);
  } catch (err) {
    console.log("No changes to commit.");
  }

  console.log("=== Step 4: Pull latest changes from remote ===");
  run("git pull --rebase origin master");

  console.log("=== Step 5: Push to remote ===");
  run("git push origin master");

  console.log("✅ Sitemap updated and pushed successfully!");
} catch (err) {
  console.error("❌ Failed to update sitemap:", err);
  process.exit(1);
}
