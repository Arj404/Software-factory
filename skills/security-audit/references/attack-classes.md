# Attack Classes

A checklist to walk, not a textbook. Apply only the classes that fit the code under review. A hit is a candidate: confirm it with the finding fields and the disproving checks in `references/review-rules.md` before reporting.

## Entry Points and Trust Boundaries

- List every place input from a principal enters: routes, handlers, RPC methods, parsers, decoders, consumers, webhooks, CLI and config loaders, scheduled jobs, build and release pipelines.
- For each, name who reaches it, what they control, the controls on the path (with file and symbol), and the sinks.
- Identify the lowest-trust principal that can reach each operation. A route reachable before authentication or from a peer the code treats as trusted is a boundary.
- For a library, treat caller-supplied data from a remote party as untrusted even when the application wraps the call.

## Absent and Uneven Controls

- Compare sibling handlers, methods, message types, and wrappers that do the same kind of work: does one lack authentication, authorization, validation, escaping, a size limit, or an attempt limit that its peers have?
- For each security option (proxy, TLS settings, host allowlist, redirect limit, timeout, strict mode), does it reach every transport, protocol version, redirect, retry, and fallback path?
- Is there a second path to the same protected effect (alternate hostname, preview URL, API version, internal call, direct origin) that skips a check?
- Do module-level state, singletons, caches, pooled connections, or async context carry identity, headers, or tenant data from one request into the next?
- What bounds failed attempts at a login, token, reset, or one-time code before the caller is authenticated? What bounds body, message, frame size, item count, and nesting depth?
- Does a check compare a value in one form (raw, encoded, mixed case, not normalised) and use it in another? Cite both lines.
- On error, timeout, absent value, or lost backing store, does the security decision deny? Check every `catch`, default, and early return.

## Access Control and IDOR

- Does every operation check authorization, not just authentication? Does a new route or method forget the check its siblings have?
- Is the checked permission the right one for the right resource via the right mechanism?
- Can a request field (body id, tenant, role, owner, flag) override the permission the server intended?
- Do bulk, batch, export, import, search, and list operations enforce per-item and per-tenant permissions in the query itself, not in a later filter?
- Do field-level read and write policies apply after aliases and old field names resolve? Does a serializer or projection return protected properties?
- Can a principal reach another principal's object by guessing or changing an identifier, or through an alternate route with weaker checks?

## Injection

- Trace input to SQL, command, template, markup, header, log, path, deserializer, redirect, and outbound-request sinks.
- Does a sort column, field name, table, operator, header name, or format chosen by the request pass an allowlist? Value escaping does not protect a name.
- Do shell or process calls use separate arguments with an end-of-options marker, or concatenate into one command string?
- Is template text server-owned, and does every output context (HTML, attribute, script, URL, CSS) get its own encoder and a scheme allowlist?
- For log records: can input create a record boundary, overwrite a fixed field, or carry terminal control bytes?
- Look for second-order injection: data stored safely, then read by other code into a dangerous context.

## Auth and Session Lifecycle

- Are session identifiers rotated on login, account switch, MFA completion, and privilege change, and invalidated on logout, password change, revocation, and disable?
- Are tokens, codes, and reset links random, bound to user and action, single-use, and expired? Are old tokens and sessions invalidated when a new one is issued?
- Does token verification pin the algorithm and key source and check issuer, audience, expiry, nonce, and session binding? Is `kid`, `jku`, or `x5u` untrusted key selection?
- Can a valid first factor enroll or replace a second factor, or reset a password, without the prior assurance the policy requires?
- Does a step-up challenge bind to the principal, session, and action, and is the assurance check present on every route, including API, batch, and recovery paths?
- Are MFA or device disablement, account deletion, and identifier reassignment applied in one transaction that revokes every credential, factor, session, and link?

## Crypto and Secrets

- Are secrets, keys, tokens, or default credentials hardcoded in source, fixtures, images, build args, logs, errors, URLs, or client bundles?
- Is randomness from the system generator, with enough bits after truncation, and no caller seed or modulo bias?
- Are algorithms, modes, key sizes, and tag lengths chosen from a server allowlist and never from input or stored metadata?
- Does signature or certificate verification run before the object is used, on the exact bytes or typed object consumed, with hostname, chain, and purpose checked?
- Do crypto failures fail closed, with one uniform error, or fall back to no crypto or plaintext on error or timeout?
- Does password hashing use a dedicated function with a unique salt and current cost, with no fast-digest legacy fallback?

## File and Path Handling

- Does any request or stored field name a file to read, write, delete, include, or load? Resolve it as an opaque handle or allowlisted ID under a fixed base.
- Are rooted, drive-relative, network-share, device, extended-length, alternate-stream, pseudo-file, and symlinked components rejected before a path join?
- Do uploads use a generated storage name, check an extension allowlist on the final decoded name, and store outside executable or served roots?
- Is archive extraction bounded against traversal, absolute paths, symlinks, and expansion size?
- Is file type decided once from decoded content, and is a fixed content type with no-sniff and attachment disposition used when serving?
- Are created files given restrictive permissions at creation, not after, and kept out of served or shared roots?

## SSRF and Outbound Requests

- Does any user-set URL, webhook, callback, or stored destination get fetched by the server? Apply the destination policy at each delivery, retry, and replay.
- Is the destination classified by parsed binary address (loopback, private, link-local, IPv4-mapped IPv6, zone IDs, non-decimal forms) and not by host string or substring match?
- Is the address that was approved the address that is connected, including redirects, DNS rebinding, retries, and pooled connections?
- Is the scheme allowlisted on the first request and every redirect, with unused protocol handlers disabled?
- Are credentials (authorization headers, cookies, client certificates, proxy credentials) dropped or recomputed when scheme, host, or port changes?
- Do server-side renderers, converters, and importers apply the same destination policy to every derived request (stylesheets, images, frames)?

## Business-Logic Abuse

- Can a workflow skip steps, go backwards, replay a completed flow, or reach an invalid state? If step 2 of 3 fails, is step 1 rolled back?
- Are check-then-act operations atomic, or can concurrent requests double-spend, double-approve, or lose updates?
- Are amounts, quantities, prices, and taxes recomputed on the server from trusted identifiers with bounds and sign checks?
- Can input to one operation bypass a restriction enforced on a different operation for the same effect?
- Is time logic (expiry, windows, clock skew, timezone) evaluated consistently at boundary moments?
- Do export, backup, preview, import, search, filter, and sort respect the same access model and reveal nothing through side effects or errors?

## Resource Exhaustion

- Is there an input-to-cost path with a missing effective bound and impact on another user or the shared service?
- Are body, file, message, and decompressed size bounded after every expansion and across parser stages?
- Can one small input cause super-linear parsing, matching, recursion, fan-out, or downstream calls?
- Are per-principal and aggregate limits keyed on a canonical principal before the work starts, covering retries, reconnects, and child work?
- Can malformed or cancelled work leak file descriptors, sockets, timers, temp files, or worker slots?
- Does one untrusted input reach a fatal error, infinite loop, deadlock, or poison record in a shared process or queue?

## Supply Chain and CI

- Are dependencies, actions, containers, tools, and downloaded files pinned to immutable versions or digests, and does the build use the lockfile in frozen mode?
- Does an untrusted event (fork, PR, issue comment, artifact, cache) run contributor-controlled code with secrets, write tokens, or deployment authority?
- Does attacker-influenced text from events, branch names, or artifacts enter shell commands, workflow expressions, or runner env/output files?
- Are secrets kept from build layers, logs, artifacts, source maps, and packaged debug output?
- Do install scripts or build hooks of unreviewed packages run on credentialed workers?
- Does release or update metadata bind version, product, channel, and target to the authenticated payload?

## Cloud and Deployment Configuration

- Does the workload identity grant only the operations and resources needed, with untrusted input unable to select the target?
- Are ingress, listeners, ports, and security rules exposing admin, debug, metrics, or internal APIs to a lower-trust network?
- Does a container request privileged mode, host namespaces, host paths, device mounts, or runtime sockets that cross into host authority?
- Do dev defaults, flags, feature gates, or overlays disable authentication, transport security, or tenant scoping in a maintained deployment?
- Are buckets, signed URLs, sharing settings, and registries private by default and bound to principal, operation, object, and expiry?
- Does a backend trust forwarded identity or authorization headers from peers outside the intended proxy, or from an alternate path around the edge?

## Client-Side

- Trace browser sources (URL, fragment, `document.referrer`, `window.name`, messages, storage) to executing sinks (`innerHTML`, `document.write`, string eval, `javascript:` URLs, framework escape hatches).
- Does a `postMessage` handler check exact origin (and source where needed) before acting on `event.data`; does the sender avoid `*` for sensitive data?
- Can attacker-controlled keys reach a recursive merge or path set that pollutes a prototype, and does a reachable gadget consume it?
- Does CORS reflect or weakly match `Origin` while allowing credentials on sensitive responses?
- Does a service worker, cache, `localStorage`, IndexedDB, or client state keep tokens, private responses, or authorization decisions readable after account switch or logout?
- Do sanitizer output, served user bytes, and loaded scripts keep content type, integrity, and same-origin boundaries intact?

## AI and LLM

- Does untrusted content (RAG document, web page, file, email, tool response, memory) enter another principal's model context or durable memory, and what deterministic control stops it?
- Are model outputs, memory entries, tool descriptions, and server metadata treated as untrusted input at every sink they reach (SQL, shell, file, URL, privileged API)?
- Does a tool handler re-check the requesting principal's permission on the named resource, or does it act under a broader service identity (confused deputy)?
- Is a user approval bound to the normalised tool name, arguments, resource, principal, and expiry, and rejected when they change or replay?
- Does model-produced code or expressions execute in a sandbox without host files, network, or service credentials?
- Are prompt roles and provenance preserved across adapters, history compaction, and truncation, so untrusted text cannot impersonate system instructions?

## Memory Safety and Native Code

- Re-derive every length, offset, index, and allocation from attacker-controlled input against the worst accepted case, including integer overflow, underflow, truncation, and unit confusion.
- Are buffers, padding, and struct fields initialised before being returned, hashed, or serialised?
- Can callbacks, timers, iterators, or cached pointers use memory after free, or can a tag/union/downcast read a wrong type?
- Are refcounts, shared state, and lazy initialisers free of races and TOCTOU between check and use?
- Do FFI and ABI boundaries agree on length units, ownership, layout, alignment, and unwind/exception rules?
- Are lengths and indices from pointers, kernel copies, devices, or wasm guests validated against the checked buffer before use, with no repeated read of mutable caller memory?
