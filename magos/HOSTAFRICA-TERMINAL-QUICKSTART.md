# HostAfrica MAGOS terminal quickstart

Verified from owner cPanel terminal output, 2026-12-01: existing checkout `$HOME/repositories/myriad-green`; Node 20 activation script `$HOME/nodevenv/repositories/myriad-green/magos/20/bin/activate`. A Node 14 environment also exists; do not select it for current MAGOS. Git 2.47.3 was reported. No new checkout or environment is required.

## Start every new terminal session

```bash
source "$HOME/nodevenv/repositories/myriad-green/magos/20/bin/activate" && cd "$HOME/repositories/myriad-green" && node -v
```

These are known paths, not a reason to repeat directory discovery. If activation fails or paths change, investigate then update this document. Node activation itself is session-local; a new terminal may require it again.

## Before a release (read-only)

```bash
git status --short
git branch --show-current
git rev-parse HEAD
git ls-remote origin refs/heads/main
```

For PR #131 candidate inspection only, also run `git ls-remote origin refs/heads/codex/magos-water-ui-integration-20261201`. Do not confuse the candidate with approved main or assume it is deployable. Verify current SHA, clean checkout, approved target, backups and release gates before any deployment. Follow `magos/scripts/hostafrica-release.sh` and its explicit approval requirements; never bypass them. No secrets in terminal screenshots or repository documentation.

## Verified host profile — 2026-12-01

- cPanel account home: `/home/myriaauq`; host: `cpr52` (HostAfrica).
- Repository: `/home/myriaauq/repositories/myriad-green`, private GitHub origin `jacquesmit/myriad-green`.
- Application root: `/home/myriaauq/repositories/myriad-green/magos`.
- Node activation succeeded; actual version `v20.20.2`. Git `2.47.3`.
- Runtime origin: `https://runtime.myriadgreen.co.za`; dashboard `/operator`.
- Existing release controller: `magos/scripts/hostafrica-release.sh`. It checks exact approved main SHA, tracked changes, separate private credentials, declared release SHA, backup approval and authenticated runtime preflight. It writes rollback receipts to `$HOME/.magos-release-evidence` and recycles only the scoped MAGOS worker. Never print token values.
- Latest screenshot: detached HEAD at `da45579d06b43094b2ee560979c80225694a5a76`, no tracked changes reported. Untracked `magos/node_modules`, `magos/runtime/app.js.authdiag.bak`, `magos/tmp/` were present. Preserve; do not run `git clean`, reset or delete them blindly. These are observations, not permanent guarantees.
- Private origin connectivity verified. Candidate SHA observed `055ceb41811a09158cb4248a628906d2cc253593` (historical only; subsequent commits supersede it).

## One-command routine inspection

```bash
source "$HOME/nodevenv/repositories/myriad-green/magos/20/bin/activate" && cd "$HOME/repositories/myriad-green" && bash magos/scripts/hostafrica-release.sh inspect
```

Use this single consolidated inspection before releases instead of multiple screenshots. The controller already checks current host SHA, main SHA, tracked cleanliness and worker presence. Its inspection does not certify live readiness or candidate acceptance. Only request targeted additional diagnostics on failure or for a specific unresolved gate.

## Operating rule

Reuse this profile in future conversations; do not repeat path discovery, broad filesystem scans or version checks unless configuration changes or startup fails. Repeat only changing safety facts immediately before a release. User prefers existing terminal, no additional staging infrastructure unless explicitly approved. A draft candidate must not be deployed through a controller restricted to approved main. Browser acceptance and production authorization remain separate.

Status: host paths, activation and connectivity VERIFIED. Documentation on integration branch only; production unchanged.

## Worker incident runbook — consult before requesting terminal diagnostics

HostAfrica tickets #9342462 and #3622207 are referenced in the existing release controller as evidence for the scoped LiteSpeed Node worker recycling procedure. Do not reopen the historical stale-worker investigation without contradictory evidence. `MAGOS_WORKER=NOT_DETECTED` is an observation, not a deployment failure; the worker may be idle. First check the runtime `/healthz` endpoint; if healthy, proceed to deployed identity and authenticated preflight as required. If unhealthy, inspect actual logs and targeted worker state; never kill unrelated Node processes. Use the existing release controller for approved main deployments only. Do not bypass its safeguards to preview a draft PR.

Mandatory documentation-first workflow: before asking the owner to run commands, read this runbook and the existing release controller; reuse verified paths and previous resolutions, request only unresolved evidence, and record new findings here. A healthy response does not prove the candidate is deployed. Current worker absence reported by owner on 2026-12-01; live health not yet verified.
