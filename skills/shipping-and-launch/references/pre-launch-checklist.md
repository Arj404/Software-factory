# Pre-Launch Checklist

Mark an item green only when you have evidence from the current commit: a command result, a file, a test output, or a dashboard. Otherwise mark it "not verified" with the reason.

## Code Quality

- [ ] Unit, integration, and e2e tests pass (record the exact commands and exit codes)
- [ ] Build succeeds with no new warnings
- [ ] Lint and type checks pass; no gate is skipped or disabled to make it pass
- [ ] Change reviewed and approved
- [ ] No debug logging, commented-out code, or unresolved TODOs left in the diff
- [ ] Error handling covers expected failure modes
- [ ] Swagger/OpenAPI output is regenerated and committed when routes or DTOs changed

## Security

- [ ] No secrets, tokens, or credentials in code, config, or history
- [ ] Dependency audit (`npm audit`, `pip-audit`, `cargo audit`, `govulncheck`, ...) has no critical or high vulnerabilities
- [ ] Input validation on all user-facing endpoints
- [ ] Authentication and authorization checks cover new endpoints and actions
- [ ] Security headers configured (CSP, HSTS, etc.)
- [ ] Rate limiting on authentication endpoints
- [ ] CORS restricted to specific origins, not wildcard
- [ ] Security review run for the change (via `/security-audit`) or the change is recorded as not security-relevant
- [ ] Repository threat model consulted (`docs/threat-model.md`) when one exists and its invariants hold

## Performance

- [ ] Core Web Vitals within "Good" thresholds for changed UI
- [ ] No N+1 queries on critical paths
- [ ] New or changed queries have appropriate indexes
- [ ] Images optimized and lazy-loaded where below the fold
- [ ] Bundle size within budget
- [ ] Caching configured for static assets and repeated queries

## Accessibility

- [ ] Keyboard navigation works for every interactive element
- [ ] Focus management is correct for modals and dynamic content
- [ ] Color contrast meets WCAG 2.1 AA (4.5:1 for text)
- [ ] Error messages are descriptive and associated with their fields
- [ ] Screen reader conveys page content and structure
- [ ] No new axe-core or Lighthouse accessibility violations in changed views

## Infrastructure and Operations

- [ ] Production environment variables and secrets provisioned (values not in the repository)
- [ ] Database migrations applied or ready to apply, with a tested down path
- [ ] DNS, TLS, and CDN configured where the change touches them
- [ ] Health check endpoint exists and responds
- [ ] Logs, metrics, traces, and alerts are configured for the new behavior
- [ ] Monitoring dashboards and alert runbooks exist for user-facing changes
- [ ] Rollback plan documented and reachable

## Documentation

- [ ] README updated with new setup requirements
- [ ] API documentation current
- [ ] ADR recorded for any architectural decision
- [ ] Changelog updated
- [ ] User-facing documentation updated where applicable
