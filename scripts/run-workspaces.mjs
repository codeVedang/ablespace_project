import { spawn } from "node:child_process";

const script = process.argv[2] ?? "dev";
const npmCli = process.env.npm_execpath;
const workspaces = [
  { name: "@nexa/web", script },
  { name: "@nexa/api", script: script === "start" ? "start:prod" : script }
];
const children = workspaces.map((workspace) =>
  spawn(process.execPath, [npmCli, "run", workspace.script, "--workspace", workspace.name], {
    stdio: "inherit",
    env: process.env
  })
);

let finished = false;

const closeChildren = () => {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
};

for (const child of children) {
  child.on("exit", (code, signal) => {
    if (finished) return;
    if (code === 0 || signal === "SIGINT") return;
    finished = true;
    closeChildren();
    process.exitCode = code ?? 1;
  });
}

process.on("SIGINT", () => {
  finished = true;
  closeChildren();
});

process.on("SIGTERM", () => {
  finished = true;
  closeChildren();
});
