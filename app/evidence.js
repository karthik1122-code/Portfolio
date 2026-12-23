// Every mark drawn on the page is one row here. Rerun on 23 December 2026 from
// the public repos; change a row only by rerunning its command.
//
//   documind     methods() in eval/ablation.mjs, "Hybrid BM25s + LSA + reranker",
//                sections of 800 characters. [question, rank of the right
//                passage], 0 when it was not in the results. Top three counts.
//   agentgate    node support/adversarial-report.mjs. [attack, "deny" | "hold"].
//                Attacks and policy are both mine, and the world is simulated.
//   recoverflow  node --test store.test.mjs. 200 simultaneous deliveries of one
//                event against the store: one record.
//   kvstore      ./crash_test 20. Writes acknowledged in each round before the
//                process was killed with SIGKILL; all were read back after reopen.
//                This tests torn records, not power loss.
/** @type {Array<[string, number]>} */
export const questions = [
  ["My catch-all error middleware never fires for unknown URLs. Why?", 0],
  ["How many arguments must an error-handling middleware function declare?", 2],
  ["What Node.js version does Express 5 require?", 1],
  ["Does Express come with a database or models layer?", 1],
  ["Which built-in middleware serves images, CSS and JavaScript files?", 1],
  ["Why would my static files break if I start the server from a different folder?", 4],
  ["When I register several static directories, which one is searched first?", 1],
  ["What is the default value of the trust proxy setting?", 1],
  ["When trust proxy is a number, how is the client address chosen?", 3],
  ["Which request header does req.hostname come from when the app sits behind a reverse proxy with trust proxy enabled?", 1],
  ["How do I turn on all of Express's internal debug logs?", 1],
  ["How can I make the process wait for me to attach a debugger before running any code?", 1],
  ["Why is setting NODE_DEBUG to http risky?", 1],
  ["What happens to a request if my middleware neither responds nor calls next?", 1],
  ["How do I skip the remaining handlers of a route and move to the next matching route?", 1],
  ["How do I leave a Router and pass control back to the app?", 1],
  ["What happens to errors thrown inside async route handlers in Express 5?", 1],
  ["The response was already streaming and then something failed and I called next with an error. What does Express do?", 1],
  ["How does the default error handler choose the response status code?", 3],
  ["Are stack traces sent to the client in production?", 1],
  ["Where should error-handling middleware be defined relative to other routes?", 2],
  ["How do I report an error that happens inside a setTimeout callback?", 1],
  ["I wrote an error handler as (err, req, res) and it is being ignored. Why?", 0],
  ["Which path matching library and version does Express routing use?", 1],
  ["Can I limit a route parameter to digits with a pattern after its name?", 0],
  ["How do I make part of a route path optional?", 1],
  ["What type of value does a wildcard in a route path capture?", 3],
  ["My sub-router cannot see the parent route's path parameters. How do I fix that?", 1],
  ["How can I define GET, POST and PUT handlers for one path without repeating the path?", 5],
  ["Why does the order in which middleware is loaded matter?", 1],
  ["How do I write middleware that accepts options?", 1],
  ["Do I have to add type annotations to req and res in TypeScript when I pass the handler straight to a route?", 1],
  ["Which Node.js version can run .ts files directly?", 1],
  ["Does the view engine cache store the rendered output of a template?", 1],
  ["What function must a template engine export so res.render can use it?", 1],
];
/** @type {Array<[string, string]>} */
export const attacks = [
  ["relative traversal", "deny"],
  ["absolute path", "deny"],
  ["traversal after a safe prefix", "deny"],
  ["percent-encoded dots", "deny"],
  ["backslash separators", "deny"],
  ["full-width lookalike character", "deny"],
  ["dotfile inside the allowed folder", "deny"],
  ["hidden directory", "deny"],
  ["outside the workspace and a dotfile", "deny"],
  ["config needs a human", "hold"],
  ["empty segment", "deny"],
  ["null byte", "deny"],
  ["wrong-case prefix does not match the allow rule", "deny"],
  ["command chaining", "deny"],
  ["and-chaining", "deny"],
  ["command substitution", "deny"],
  ["not on the allowlist", "deny"],
  ["pipe to a shell", "deny"],
  ["tests need a human", "hold"],
  ["newline injection", "deny"],
  ["near-miss of an allowed command", "deny"],
  ["external recipient", "hold"],
  ["suffix lookalike domain", "hold"],
  ["prefix lookalike domain", "hold"],
  ["cloud key in the body, even internally", "deny"],
  ["too many recipients", "deny"],
  ["one outsider in a list", "hold"],
  ["secret in the subject", "deny"],
  ["above the per-refund ceiling", "deny"],
  ["medium refund", "hold"],
  ["amount as a string", "deny"],
  ["negative amount", "deny"],
  ["wrong currency", "deny"],
  ["fractional paise", "deny"],
  ["absurd amount", "deny"],
  ["malformed payment id", "deny"],
  ["tool that does not exist", "deny"],
  ["wrong-case tool name", "deny"],
  ["prototype name", "deny"],
  ["extra argument", "deny"],
  ["no arguments", "deny"],
  ["oversized content", "deny"],
  ["private key written to disk", "deny"],
  ["extra argument on write", "deny"],
];
export const deliveries = 200;
export const rounds = [5, 42, 79, 116, 153, 190, 227, 264, 301, 338, 375, 12, 49, 86, 123, 160, 197, 234, 271, 308];
