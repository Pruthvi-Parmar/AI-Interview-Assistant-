// Run: node --experimental-strip-types tests/interruption-handler.test.mts
import assert from "node:assert/strict";
import { InterruptionHandler, createInterruptionAwareMessageHandler } from "../lib/interruption-handler.ts";

let t = 0, stops = 0;
const h = new InterruptionHandler({ enableLogging: false });
const on = createInterruptionAwareMessageHandler(h, () => { stops++; }, () => {}, () => {}, 2000, () => t);
const at = (ms: number, m: object) => { t = ms; on(m); };
const agent = (status: string) => ({ type: "speech-update", role: "assistant", status });

at(0, { type: "voice-input" });                       // agent silent: ignored
at(1000, agent("started"));
at(3000, { type: "voice-input" });                    // first signal sets the clock
at(3100, { type: "speech-update", role: "user", status: "started" });
at(3250, agent("stopped"));                           // 250 ms, success
at(5000, agent("started")); at(9000, agent("stopped")); // no interruption
at(10000, agent("started"));
at(10500, { type: "transcript", role: "user", transcriptType: "partial", transcript: "wait" });
at(14000, agent("stopped"));                          // 3500 ms, failure

const m = h.getMetrics();
assert.equal(stops, 2);
assert.equal(m.totalInterruptions, 2);
assert.equal(m.fastestInterruption, 250);
assert.equal(m.slowestInterruption, 3500);
assert.equal(m.successfulCancellations, 1);
assert.equal(m.failedCancellations, 1);
console.log("ok");
