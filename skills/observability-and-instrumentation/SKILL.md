---
name: observability-and-instrumentation
description: Instrument features so production behavior is visible and diagnosable with structured logs, RED/USE metrics, OpenTelemetry traces, and SLI/SLO-based alerts. Use when adding logging, metrics, tracing, or alerting, or when shipping a feature that needs production evidence. Not for debugging a live failure (use skills/diagnosing-bugs/SKILL.md) and not for launch checklists or rollback triggers (use skills/shipping-and-launch/SKILL.md).
---

# Observability and Instrumentation

Instrument as you build, not after the first incident. Telemetry answers "what is the system doing and why" from outside the code using the signals the code emits.

The required formats, fields, methods, and standards for this repository live in `instructions/observability.instructions.md`. Load and follow it. This skill is the workflow for applying it to a feature: what questions to answer, which signal to add, and how to verify the telemetry works.

Announce at the start: "I'm using the observability-and-instrumentation skill to instrument this feature."

## When to Use

- Building a feature that runs in production
- Adding a new service, endpoint, background job, queue, or external integration
- A production incident took too long to diagnose
- Setting up or reviewing alerts and runbooks
- Reviewing a change that adds I/O, retries, queues, or cross-service calls

**Not for:**

- Diagnosing a failure happening right now. Load and follow `skills/diagnosing-bugs/SKILL.md`; observability is what makes that faster next time.
- Launch-day monitoring checklists, rollout thresholds, and rollback triggers. Use `skills/shipping-and-launch/SKILL.md`.
- Optimizing measured slowness without a diagnosis. First find the cause.

## 1. Define "Working" Before Instrumenting

Telemetry without a question is noise. Write down 2–4 questions an on-call engineer will ask about this feature, then map each signal to a question:

```text
FEATURE: checkout payment retry
QUESTIONS ON-CALL WILL ASK:
1. What fraction of payments succeed on first attempt vs after retry?
2. When a payment fails permanently, why? (provider error? timeout? validation?)
3. Is the payment provider slower than usual?
```

Every log, metric, and span you add must help answer one of those questions. If you cannot name the questions, do not start instrumenting.

## 2. Pick the Right Signal

| Signal | Answers | Cost profile | Example |
|---|---|---|---|
| Structured log | What happened in this specific case? | Per event; grows with traffic | `payment_failed` with provider error code |
| Metric | How often and how fast, in aggregate? | Fixed per series; cheap to query | p99 latency of provider calls |
| Trace | Where did time go across services? | Per request; usually sampled | One slow checkout, broken down by hop |

Metrics tell you **that** something is wrong; traces tell you **where**; logs tell you **why**.

## 3. Structured Logging

Follow the JSON format, required context fields, log levels, and sensitive-data rules in `instructions/observability.instructions.md`.

Workflow:

1. Log events, not prose. Use a stable event name plus machine-readable fields. Never interpolate values into a sentence:

   ```json
   {"level":"warn","event":"payment_failed","paymentId":"...","provider":"stripe","errorCode":"card_declined","attempt":2}
   ```

2. Attach the correlation ID at the system boundary (`request_id` or the instruction's trace/span IDs) to every log line, span, and outbound call. Propagate it across HTTP headers and queue metadata.
3. When more than one entry point writes to one log sink (scheduler, webhook, replay endpoint, CLI), stamp the entry point next to the correlation ID where the run starts and propagate it. A correlation ID identifies a run; it does not say which code path started it. Do not infer the entry point downstream.
4. Allowlist fields. Never log secrets, tokens, passwords, or full PII. Do not log whole request bodies.

## 4. Metrics

Use the RED and USE frameworks defined in `instructions/observability.instructions.md`.

- **RED on every request path:** every endpoint and every external dependency gets Rate, Errors, and Duration.
- **USE on every resource:** connection pools, queues, worker pools, and hosts get Utilization, Saturation, and Errors.
- **Latency is a histogram, never an average.** Read p50, p95, and p99 so the slow tail stays visible.

**Cardinality is the failure mode.** Every unique label combination is a separate time series. Use labels from small, fixed sets: route template, status class (`2xx`, `5xx`), method, provider name.

```text
OK as label:    route="/api/tasks/:id"   status_class="5xx"   provider="stripe"
NEVER a label:  user_id, email, request_id, full URL, error message text
```

User IDs, request IDs, raw URLs, and error text belong in logs and traces, not metric labels.

## 5. Tracing

Follow the OpenTelemetry and W3C Trace Context rules in `instructions/observability.instructions.md`.

- Start with automatic instrumentation for HTTP, gRPC, and database clients, then add manual spans only around meaningful internal units of work (for example `applyDiscounts` or `chargeProvider`).
- Attach the attributes on-call will filter by, without sensitive data.
- Propagate context across every async boundary: HTTP headers, queue metadata, background job payloads. A missing propagation point breaks the trace at the gap.
- Sample head-based at a low rate by default; keep 100% of errors when the backend supports tail sampling.

## 6. SLIs, SLOs, and Alerting

Use the SLI definitions and burn-rate alerting rule in `instructions/observability.instructions.md`. For each user-facing capability, pick the SLI, state the SLO target and window, and treat the gap as the error budget (used by `skills/shipping-and-launch/SKILL.md`).

Alert on **symptoms users feel**, not on causes:

```text
SYMPTOM (page-worthy):           CAUSE (dashboard, not a page):
error rate > 1% for 5 min        CPU at 85%
p99 latency > 2s                 one pod restarted
queue age > 10 min               disk at 70%
```

Rules for every alert:

1. It is actionable. If the response is "ignore it, it self-heals", delete it.
2. It links to a runbook. Store runbooks in `docs/runbooks/` named after the alert. A minimum runbook answers three things without the reader thinking: what it means, what to check first, and who to escalate to.
3. Its threshold and duration come from the SLO or historical data, not a guess.
4. Use two severities only: **page** (user-facing, act now) and **ticket** (degradation, act this week).

Update the runbook as part of closing every incident where it was used. A stale runbook builds false confidence.

## 7. Verify the Telemetry Itself

Instrumentation is code and can be wrong. Before calling the work done:

- Force an error in staging and find it by correlation ID; confirm the fields are structured, not `[object Object]`.
- Send test traffic and confirm metric series appear with the expected labels and sane values.
- Follow one request across services in the tracing UI and confirm there are no broken spans.
- Fire each new alert once (temporarily lower the threshold) and confirm it reaches the right channel with a working runbook link.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll add logging after it works" | "After" becomes "after the first incident", the most expensive moment to discover you are blind. |
| "More logs means more observability" | Unstructured noise slows incidents down. Three queryable events beat three hundred prose lines. |
| "We can just look at dashboards when something breaks" | Dashboards built without questions show everything except the answer. Start from on-call questions. |
| "User ID as a metric label makes debugging easier" | It makes the metrics backend fall over. High-cardinality values belong in logs and traces. |
| "Tracing is overkill for two services" | Two services already means cross-service latency questions logs cannot answer. Auto-instrumentation makes the cost small. |

## Red Flags

- A feature with retries, queues, or external calls and zero new telemetry
- Log lines built by string interpolation instead of structured fields
- No correlation ID, so each log line is an orphan
- One log stream fed by several entry points with no field naming which one produced the line
- Metrics labeled with user IDs, raw URLs, or error message text
- Latency tracked as an average with no percentiles
- Alerts on causes (CPU, memory) paging humans while user-facing error rate is unmonitored
- Alerts that fire daily and get acknowledged without action
- Secrets, tokens, or full request bodies in logs

## Verification

- [ ] The on-call questions are written down and each new signal maps to one
- [ ] All log output is structured JSON with stable event names
- [ ] Every log line carries a correlation ID; shared log sinks carry an entry-point field set where the run starts
- [ ] No secrets, tokens, or unredacted PII in actual log output (spot-check it)
- [ ] RED metrics exist for every new endpoint and external dependency with bounded labels
- [ ] USE metrics cover new or changed resources
- [ ] Latency is a histogram with queryable p95/p99
- [ ] A request can be followed end-to-end in the tracing UI without broken spans
- [ ] Every new alert is symptom-based, links a runbook, and was test-fired once
- [ ] An induced staging failure was located from telemetry alone
