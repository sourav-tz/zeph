import { spawn } from "child_process";
import path from "path";

export function runChatbot(message) {
  return new Promise((resolve, reject) => {
    const script = path.join(
      process.cwd(),
      "ml","chatbot","predict.py"
    );

    const py = spawn("python3", [
      script,
      JSON.stringify({ message })
    ]);

    let output = "";
    let error = "";

    py.stdout.on("data", d => output += d);
    py.stderr.on("data", d => error += d);

    py.on("close", code => {
      if (code !== 0) return reject(error);
      resolve(JSON.parse(output));
    });
  });
}