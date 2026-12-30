// The insides and the measurements of the four engineering projects. Every figure is in that project's README or in the test it names.
export const proof = {
  tinygpt: { art: "All 50,176 weights, one square each.", flow: ["Your text", "Tokenizer, 512 pieces", "Two attention blocks", "Next word"], rows: [["Size", "50,176 numbers"], ["Training", "1,200 steps of 32 windows"], ["Held-out score", "0.3550 bits per byte"], ["PyTorch and JavaScript", "Same output, checked by a test"]] },
  nanoscope: { art: "512 of the switches, larger if they fire more often.", flow: ["Story text", "GPT, 2.36M numbers", "Output of layer 3", "3,072 switches"], rows: [["Loss, small to large", "3.09, 2.86, 2.60"], ["Switches on per word", "21.1"], ["Signal kept", "76.8%"], ["Dead switches", "0 of 3,072"]] },
  kvstore: { art: "A real log file, byte by byte. Red is a record I cut short.", flow: ["Write", "Checksum and log", "One flush, many writers", "Index in memory"], head: ["On 2 cores", "kvstore", "SQLite"], rows: [["Reads a second", "809,783", "311,216"], ["Writes, OS flushes", "652,113", "175,408"], ["Writes, flushed each time", "9,895", "13,985"], ["Sanitizers in CI", "Memory, threads, undefined"]] },
  evalkit: { art: "5,000 redraws, one dot each. Green is the 95% range.", flow: ["Two sets of answers", "Pair by question", "Draw again, 5,000 times", "Gap and range"], rows: [["Search against none", "+34.6 (15.4 to 53.8)"], ["Bigger against smaller", "+11.5 (0 to 26.9)"], ["Python and JavaScript", "Same numbers, checked by a test"], ["Packages needed", "None"]] },
};
const pr = (repo, n) => `https://github.com/${repo}/pull/${n}`, otel = "open-telemetry/opentelemetry-python-contrib", kube = "kubeflow/sdk";
/** Pull requests to other people's projects. States checked on 31 December 2026. */
export const pulls = [
  ["OpenTelemetry", "Tests that asyncclick tracing stays quiet when tracing is off", "Merged", pr(otel, 5524)],
  ["OpenTelemetry", "Fix a urllib3 crash on repeated Content-Length headers", "In review", pr(otel, 5564)],
  ["OpenTelemetry", "Fix the gRPC client ignoring the tracer it was given", "In review", pr(otel, 5563)],
  ["Kubeflow", "Mark an optimization job as failed when every trial failed", "In review", pr(kube, 1188)],
  ["Kubeflow", "Add a working directory option for local training jobs", "In review", pr(kube, 1214)],
];
