# Modus21 Job MVP Suite

This package now contains **six standalone MVP web apps** with dedicated UIs and direct links.

Primary focus: a practical, interview-ready artifact for the **AI/ML Full Stack Engineer (5000128)** lane while staying useful for currently listed Modus21 systems/data/cloud roles.

## App Links

- `index.html` (hub): links to all MVPs + role filter matrix.
- `mvp-aiml-cockpit.html`: AI/ML Delivery Readiness Cockpit (weighted readiness, blockers, sprint plan, evidence pack export).
- `mvp-mission-binder.html`: Mission Delivery Binder (cross-app artifact intake, role mapping, 30-60-90 execution brief, bundled export).
- `mvp-ai-forge.html`: AI Requirements Forge (analysis + markdown export).
- `mvp-data-console.html`: Data Reliability Console (CSV profile/audit + cleaned export).
- `mvp-devsecops-gate.html`: DevSecOps Release Gate (weighted controls + JSON decision export).
- `mvp-pitch-builder.html`: Role Pitch Builder (subject/body/ATS + mailto link).

## Value to Modus21

- Demonstrates fast execution with production-minded quality controls.
- Converts ambiguous mission requirements into measurable release decisions.
- Produces exportable artifacts that can feed sprint planning and stakeholder review.
- Combines multiple app outputs into a single recruiter/interviewer-ready binder.
- Includes test-backed scoring logic, not just a visual mockup.

## Run Locally

```bash
cd /Users/thomasverdier/modus21-mvp-suite
python3 -m http.server 8788
```

Open:

- http://127.0.0.1:8788/
- http://127.0.0.1:8788/mvp-mission-binder.html
- http://127.0.0.1:8788/mvp-aiml-cockpit.html
- http://127.0.0.1:8788/mvp-ai-forge.html
- http://127.0.0.1:8788/mvp-data-console.html
- http://127.0.0.1:8788/mvp-devsecops-gate.html
- http://127.0.0.1:8788/mvp-pitch-builder.html

## Run Tests

```bash
cd /Users/thomasverdier/modus21-mvp-suite
npm test
```

CI runs automatically on push and pull requests via `.github/workflows/test.yml`.

## Outreach Files

- `OUTREACH_EMAIL.md`
- `ROLE_OUTREACH_EMAILS.md`

## Sources Used for Alignment

- https://www.modus21.com/
- https://modus21.com/about-modus21/careers/open-positions/index.html
- https://obi1.humanic.com/apex/12c_prd/f?p=MOD_APSS:CAREERS
