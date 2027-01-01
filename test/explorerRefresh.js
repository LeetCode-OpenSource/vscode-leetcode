// Run with node test/explorerRefresh.js after npm run compile.
const assert = require("assert").strict;
const { readFileSync } = require("fs");
const { createRequire } = require("module");
const { compileFunction } = require("vm");

// Load the built modules without a VS Code extension host or a live problem list.
function load(file, mocks) {
    const filename = require.resolve("../out/src/" + file);
    const localRequire = createRequire(filename);
    const run = compileFunction(readFileSync(filename, "utf8"), ["require", "exports"], { filename });
    const result = {};
    run(name => mocks[name] || localRequire(name), result);
    return result;
}

const vscode = { env: { appName: "VS Code" } };
const shared = load("shared", { vscode });
const requests = [];
const { explorerNodeManager: manager } = load("explorer/explorerNodeManager", {
    "../commands/list": { listProblems: () => new Promise(resolve => requests.push(resolve)) },
    "../commands/plugin": { getSortingStrategy: () => shared.SortingStrategy.None },
    "../utils/settingUtils": { shouldHideSolvedProblem: () => false },
    "../shared": shared,
    "./LeetCodeNode": load("explorer/LeetCodeNode", { vscode, "../shared": shared }),
});

async function test() {
    const old = { ...shared.defaultProblem, id: "1", tags: ["old"], companies: ["old"] };
    const current = { ...old, isFavorite: true, tags: ["new"], companies: ["new"] };
    const first = manager.refreshCache();
    const second = manager.refreshCache();

    requests[1]([current]);
    await second;
    requests[0]([old, { ...old, id: "2" }]);
    await first;

    assert.strictEqual(manager.getNodeById("1").isFavorite, true);
    assert.strictEqual(manager.getNodeById("2"), undefined);
    assert.deepStrictEqual(manager.getAllTagNodes().map(n => n.name), ["New"]);
    assert.deepStrictEqual(manager.getAllCompanyNodes().map(n => n.name), ["New"]);

    const pending = manager.refreshCache();
    manager.dispose();
    requests[2]([old]);
    await pending;
    assert.deepStrictEqual(manager.getAllNodes(), []);
}

test().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
