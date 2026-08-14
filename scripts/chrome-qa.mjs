import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

const chromeDefaults = {
  win32: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  linux: "/usr/bin/google-chrome"
};
const chromePath = process.env.CHROME_PATH ?? chromeDefaults[process.platform];
const scenario = process.argv[2] ?? "desktop";
const outputPath = resolve(process.argv[3] ?? `reference/qa-${scenario}.png`);
const mobile = scenario === "mobile";
const width = mobile ? 390 : scenario === "compare" ? 1167 : 1440;
const height = mobile ? 844 : 900;
const profilePath = resolve(`.qa-chrome-${scenario}-${Date.now()}`);
const errors = [];
let nextId = 1;
const pending = new Map();

await mkdir(profilePath, { recursive: true });
await mkdir(dirname(outputPath), { recursive: true });

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${profilePath}`,
    `--window-size=${width},${height}`,
    "about:blank"
  ],
  { stdio: ["ignore", "ignore", "pipe"] }
);

chrome.stderr.on("data", (chunk) => {
  const text = String(chunk);
  for (const line of text.split(/\r?\n/)) {
    if (/ERROR|FATAL/i.test(line) && !/cloud_policy|registration/i.test(line)) errors.push(line.trim());
  }
});

const delay = (milliseconds) => new Promise((resolveDelay) => setTimeout(resolveDelay, milliseconds));

for (let attempt = 0; attempt < 100; attempt += 1) {
  if (existsSync(resolve(profilePath, "DevToolsActivePort"))) break;
  await delay(100);
}

const [port] = (await readFile(resolve(profilePath, "DevToolsActivePort"), "utf8")).split(/\r?\n/);
const targets = await fetch(`http://127.0.0.1:${port}/json`).then((response) => response.json());
const target = targets.find((item) => item.type === "page");
const socket = new WebSocket(target.webSocketDebuggerUrl);

await new Promise((resolveOpen, rejectOpen) => {
  socket.addEventListener("open", resolveOpen, { once: true });
  socket.addEventListener("error", rejectOpen, { once: true });
});

socket.addEventListener("message", (event) => {
  const message = JSON.parse(String(event.data));
  if (message.id && pending.has(message.id)) {
    const { resolveCommand, rejectCommand } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) rejectCommand(new Error(message.error.message));
    else resolveCommand(message.result);
  }
  if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails.text);
  if (message.method === "Log.entryAdded" && message.params.entry.level === "error") {
    errors.push([message.params.entry.text, message.params.entry.url].filter(Boolean).join(" "));
  }
  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
    errors.push(message.params.args.map((argument) => argument.value ?? argument.description).join(" "));
  }
});

const command = (method, params = {}) =>
  new Promise((resolveCommand, rejectCommand) => {
    const id = nextId;
    nextId += 1;
    pending.set(id, { resolveCommand, rejectCommand });
    socket.send(JSON.stringify({ id, method, params }));
  });

const evaluate = async (expression) => {
  const result = await command("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  return result.result.value;
};

const waitFor = async (expression, timeout = 20000) => {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await evaluate(expression)) return true;
    await delay(200);
  }
  return false;
};

await command("Page.enable");
await command("Runtime.enable");
await command("Log.enable");
await command("Emulation.setDeviceMetricsOverride", {
  width,
  height,
  deviceScaleFactor: 1,
  mobile,
  screenWidth: width,
  screenHeight: height
});
const navigation = await command("Page.navigate", { url: "http://localhost:3000" });

const loginReady = await waitFor("Boolean(document.querySelector('.guest-button'))");
if (!loginReady) {
  const state = await evaluate("({ url: location.href, readyState: document.readyState, html: document.documentElement.outerHTML.slice(0, 500), body: document.body?.innerText ?? '' })");
  socket.close();
  chrome.kill();
  throw new Error(`Login screen did not render: ${JSON.stringify({ navigation, state, errors })}`);
}

if (scenario !== "login") {
  const serverReady = await waitFor("Boolean(document.querySelector('.guest-button:not(:disabled)'))", 90000);
  if (!serverReady) {
    const body = await evaluate("document.body.innerText");
    throw new Error(`Workspace server did not become ready: ${body}`);
  }
  await evaluate("document.querySelector('.guest-button').click(); true");
  const dashboardReady = await waitFor("Boolean(document.querySelector('.dashboard-shell'))");
  if (!dashboardReady) {
    const body = await evaluate("document.body.innerText");
    throw new Error(`Dashboard did not render: ${body}`);
  }
  await waitFor("document.querySelectorAll('.task-card').length > 0 || Boolean(document.querySelector('.workspace-error'))");
  await delay(700);
}

const screenshot = await command("Page.captureScreenshot", { format: "png", fromSurface: true });
await writeFile(outputPath, Buffer.from(screenshot.data, "base64"));

let themePersisted = null;
let listViewWorks = null;
let formOpens = null;

if (scenario === "desktop") {
  listViewWorks = await evaluate("document.querySelector('.view-switcher button:nth-child(2)').click(); true");
  await delay(250);
  listViewWorks = listViewWorks && (await evaluate("Boolean(document.querySelector('.list-panel'))"));
  formOpens = await evaluate("document.querySelector('.heading-add-button').click(); true");
  await delay(250);
  formOpens = formOpens && (await evaluate("Boolean(document.querySelector('.task-form'))"));
  await evaluate("document.querySelector('button[aria-label=\"Close task form\"]')?.click(); true");
  await evaluate("document.querySelector('button[aria-label=\"Change theme\"]').click(); true");
  await delay(150);
  await evaluate("Array.from(document.querySelectorAll('.theme-option')).find((item) => item.textContent.includes('Midnight')).click(); true");
  await delay(150);
  await command("Page.reload", { ignoreCache: false });
  await waitFor("Boolean(document.querySelector('.dashboard-shell'))");
  themePersisted = await evaluate("document.documentElement.dataset.theme === 'midnight'");
}

const bodyText = await evaluate("document.body.innerText");
const result = {
  scenario,
  viewport: `${width}x${height}`,
  outputPath,
  screen: scenario === "login" ? "login" : "dashboard",
  bodyTextLength: bodyText.length,
  listViewWorks,
  formOpens,
  themePersisted,
  consoleErrors: [...new Set(errors.filter(Boolean))]
};

process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
socket.close();
chrome.kill();
