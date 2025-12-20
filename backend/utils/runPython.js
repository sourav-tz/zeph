import { spawn } from "child_process";
import path from "path";

export function runPrediction(data) {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(process.cwd(), "ml", "predict.py");

    const py = spawn("python", [
      scriptPath,
      JSON.stringify(data),
    ]);

    let output = "";
    let error = "";

    py.stdout.on("data", (data) => {
      output += data.toString();
    });

    py.stderr.on("data", (err) => {
      error += err.toString();
    });

    py.on("close", () => {
      if (error) {
        console.error("Python error:", error);
        return reject(error);
      }
      try {
        resolve(JSON.parse(output));
      } catch {
        reject("Invalid Python output");
      }
    });
  });
}