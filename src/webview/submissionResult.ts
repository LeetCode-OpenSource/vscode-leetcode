export interface IResult {
    [key: string]: string[];
    messages: string[];
}

export function parseSubmissionResult(raw: string): IResult {
    const output = raw.replace(/\r\n/g, "\n").replace(/\n$/, "");
    // Each CLI theme uses a different pair of markers. Keep continuation lines with their entry.
    const entries = output.split(/(?:^|\n)  [√×✔✘vXx] /).slice(1);
    if (!entries.length) {
        // CLI errors such as "[ERROR] http error" have no result marker.
        return output.trim()
            ? { messages: ["Submission output"], Output: [output] }
            : { messages: ["No result returned. Check the LeetCode output channel for details."] };
    }

    const result: IResult = { messages: [] };
    for (const entry of entries) {
        const field = /^(.+?): ([^]*)/.exec(entry);
        if (field) {
            const [, key, value] = field;
            if (value) {
                if (!result[key]) {
                    result[key] = [];
                }
                result[key].push(value);
            }
        } else if (entry.trim()) {
            result.messages.push(entry);
        }
    }
    if (!result.messages.length) {
        result.messages.push("Submission output");
    }
    return result;
}
