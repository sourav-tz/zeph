import { spawn } from "child_process";
import path from "path";

export function runPrediction(data) {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(
      process.cwd(),
      "ml",
      "seasonal",
      "predict.py"
    );

    const py = spawn("python3", [
      scriptPath,
      JSON.stringify(data),
    ]);

    let output = "";
    let errorOutput = "";

    py.stdout.on("data", (data) => {
      output += data.toString();
    });

    py.stderr.on("data", (err) => {
      errorOutput += err.toString();
    });

    py.on("close", (code) => {
      if (code !== 0) {
        console.error("Python stderr:", errorOutput);
        reject(errorOutput);
        return;
      }

      try {
        resolve(JSON.parse(output));
      } catch (e) {
        reject("Invalid Python output: " + output);
      }
    });
  });
}