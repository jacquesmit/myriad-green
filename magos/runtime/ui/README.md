# MAGOS UI v0.1
Additive, opt-in native HTML/CSS/JS foundation. See ../../docs/MAGOS-UI-DESIGN-STANDARD.md. Original implementation; no imported third-party code/assets, runtime subscriptions, packages or CDN.
Open showcase.html locally from a checkout (not served by the current MAGOS app). Theme and search are local demonstration controls, no persistence or API calls. All fixtures synthetic. Existing operator routes/assets are intentionally untouched.
Tokens and component classes are scoped under .mg-ui. First primitives: card, responsive grid, button, input, status, table, focus and reduced-motion handling. No global resets or changes to operator behavior.
Run node --test tests/magos-ui.test.js from magos. Static/behavioral checks are not browser or accessibility certification. Next: representative viewport and keyboard/contrast/browser testing, then opt-in integration via existing operator assets and review gates. No new public endpoint without review. Rollback: revert additive files; no data migration.

## Workspace prototype
Open workspace.html locally. Original native shell, mobile menu, themes, synthetic KPI drilldown, combined filters, pagination and native record dialog. Run `node --test tests/magos-ui-workspace.test.js`. No runtime route or live data; browser acceptance pending.
