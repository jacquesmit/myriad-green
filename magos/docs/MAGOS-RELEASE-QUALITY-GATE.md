# MAGOS release quality gate

Status: proposed on an isolated branch, not active enforcement. Extends [the current engineering index](MAGOS-CURRENT.md), the Control Hub Business Capability Map and the existing [delivery roadmap](../processor/delivery-roadmap.js); does not replace their rules or production acceptance gates.

## Before changing anything

Pin the candidate base and the last verified deployed SHA. Cite the approved requirements, workflow decisions, design references and current behaviour that the change must preserve. Record any conflict or missing source. Capture the current operator journey and visuals using a repeatable test case. Build on an isolated branch with test records and no production writes. Do not merge or deploy until Jacques has seen the evidence and approved release.

## What must pass

| Gate | Required evidence |
| --- | --- |
| Requirements and parity | Map each affected approved requirement to an observable result. Regression-test existing behaviour, permissions, and downstream handoffs against the pinned baseline. |
| Real workflow | Enter through the same channel and interface as the operator or customer. Show the exact expected result and independent read-back; source CI and read-only preflight are separate results. |
| Autonomous execution | Verify routine decisions from existing rules, safe handling of unknowns, one bounded retry or an approved fallback where supported, and an actionable exception when intervention is genuinely necessary. Replay identical input and verify no duplicate or unintended write, send, or post. |
| User experience | Check visual and interaction evidence on phone and desktop against the approved reference. Verify text hierarchy, spacing, narrow-screen overflow, focus, keyboard, loading, empty, error, and success states as applicable. Missing required styling or an unusable control fails. |
| Release and recovery | Record the candidate SHA, evidence, coverage gaps, change boundaries, deployment approval, rollback point and procedure. Verify the actual deployed revision and controlled public or operator read-back before claiming live acceptance. |

Evidence per gate: PASS, FAIL, NOT_VERIFIED, or justified NOT_APPLICABLE, with a link or reproducible test ID. No percentage, passing average, or deployment receipt overrides a required failed or unverified gate. Keep unknowns visible.

## First regression case: Water Alert Publisher

Use the same verified municipal notice to exercise the manual image and approved automatic-source paths in separate test runs. Compare against the last verified styled Journal post. Both paths must render the same approved Journal components on mobile and desktop, retain source attribution and the notice image when available, and pass visual read-back. Replay each input without producing a duplicate. If selected for a controlled release pilot, verify the scheduled run and published result, then verify a later scheduled replay skips it. Never publish unverified notice details or use inaccessible sources as though they were verified.

This checklist is not proof that these tests ran or that MAGOS, the Journal, or any integration is production-ready.
