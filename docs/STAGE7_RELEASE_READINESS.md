# Stage 7 — Final testing and Windows release readiness

**Status: [STAGE 7 NOT APPROVED — WINDOWS INSTALLER AND WINDOWS SMOKE TEST OUTSTANDING]**

## Prepared

- Source registry contains all 67 National 5 topic packs across five subjects.
- Regression test suite: 107 passed, 0 failed in the current development environment.
- JavaScript syntax checks and local script-reference checks are included in the final validation workflow.
- Release notes, dependency manifest, stage reports and Windows smoke-test checklist are included.
- Electron Builder is configured for a Windows x64 NSIS installer named `Schola-Setup-1.5.0.exe`.
- `BUILD_WINDOWS.bat` runs dependency installation, Electron script approval, tests and the NSIS build.

## Not completed in this environment

- No Windows machine or Windows NSIS build environment is available in this workspace.
- Wine/Windows packaging toolchain is not installed here, so a genuine Windows installer cannot be produced or smoke-tested from this environment.
- The previous Windows install reported 15 npm audit vulnerabilities (11 moderate, 3 high, 1 critical). They must be reviewed and remediated safely before public distribution; no blind `npm audit fix --force` has been applied.
- Actual Windows GUI visual inspection, install/uninstall, clean-machine launch and upgrade/backup restoration remain to be run on Windows.
- Independent teacher sign-off remains outstanding.

## Required Windows release gate

On a Windows 10/11 build machine, extract this source archive, run `npm.cmd ci`, approve the Electron install script if prompted, run `npm.cmd test`, review `npm.cmd audit`, and run `npm.cmd run dist` or `BUILD_WINDOWS.bat`. Then follow `WINDOWS_SMOKE_TEST_CHECKLIST.md`. Do not distribute the installer publicly until security findings, teacher review and all smoke tests are closed.

The source archive is a complete National 5 development build, not a completed production Windows release.
