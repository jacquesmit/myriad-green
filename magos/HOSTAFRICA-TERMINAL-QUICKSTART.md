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

Status: paths VERIFIED from screenshot; successful activation and current checkout identity still require command output. Documentation is committed to the integration branch; main and production remain unchanged.
