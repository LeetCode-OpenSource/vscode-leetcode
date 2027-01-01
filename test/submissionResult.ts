// Run after npm run compile with node out/test/submissionResult.js
import { deepStrictEqual } from "assert";
import { parseSubmissionResult } from "../src/webview/submissionResult";

deepStrictEqual(parseSubmissionResult("[ERROR] http error [code=-1]\n"), {
    messages: ["Submission output"],
    Output: ["[ERROR] http error [code=-1]"],
});
deepStrictEqual(parseSubmissionResult(" \r\n"), {
    messages: ["No result returned. Check the LeetCode output channel for details."],
});
deepStrictEqual(parseSubmissionResult("  ✔ Accepted\n  ✔ 3/3 cases passed (1 ms)"), {
    messages: ["Accepted", "3/3 cases passed (1 ms)"],
});
deepStrictEqual(parseSubmissionResult("  X Wrong Answer\r\n  X Testcase: 1\r\n2\r\n  X Answer: 3\r\n"), {
    messages: ["Wrong Answer"],
    Testcase: ["1\n2"],
    Answer: ["3"],
});
deepStrictEqual(parseSubmissionResult("  √ Output: one\n  √ Output: two\n  √ Stdout: \n"), {
    messages: ["Submission output"],
    Output: ["one", "two"],
});
