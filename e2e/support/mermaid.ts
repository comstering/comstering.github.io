import { execFileSync } from "node:child_process";
import path from "node:path";

export const convert = (markdown: string): string => {
  try {
    return execFileSync("node", [path.resolve("e2e/support/mermaid-convert.mjs")], {
      input: markdown,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    });
  } catch (error) {
    throw new Error(String((error as { stderr?: string }).stderr ?? error));
  }
};
