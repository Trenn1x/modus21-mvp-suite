# Modus21 Mission Delivery Toolkit

This package contains **seven standalone web utilities** designed for practical delivery work: intake triage, requirements shaping, readiness scoring, release control, and stakeholder communication.

## App Links

- `index.html` (hub): links to all utilities + delivery lane coverage matrix.
- `mvp-intake-prioritizer.html`: Work Intake Prioritizer (mission-value scoring, ranking, sprint recommendation, export).
- `mvp-ai-forge.html`: AI Requirements Forge (requirement decomposition, stories, risk matrix, markdown export).
- `mvp-aiml-cockpit.html`: AI/ML Delivery Readiness Cockpit (weighted readiness, blockers, two-sprint plan, evidence pack export).
- `mvp-mission-binder.html`: Delivery Dossier Builder (cross-app artifact intake, lane mapping, execution brief, bundled export).
- `mvp-data-console.html`: Data Reliability Console (CSV profile/audit + cleaned export).
- `mvp-devsecops-gate.html`: DevSecOps Release Gate (weighted controls + decision JSON export).
- `mvp-pitch-builder.html`: Stakeholder Brief Builder (audience-aware status summaries and decision-ready updates).

## Practical Use Cases

- Prioritize incoming work with a repeatable scoring model.
- Turn ambiguous mission intent into implementation-ready stories and acceptance criteria.
- Gate deployments with explicit controls and documented evidence.
- Consolidate technical outputs into a single review-ready dossier.
- Generate concise stakeholder communication without context loss.

## Run Locally

```bash
cd /Users/thomasverdier/modus21-mvp-suite
python3 -m http.server 8788
```

Open:

- http://127.0.0.1:8788/
- http://127.0.0.1:8788/mvp-intake-prioritizer.html
- http://127.0.0.1:8788/mvp-ai-forge.html
- http://127.0.0.1:8788/mvp-aiml-cockpit.html
- http://127.0.0.1:8788/mvp-mission-binder.html
- http://127.0.0.1:8788/mvp-data-console.html
- http://127.0.0.1:8788/mvp-devsecops-gate.html
- http://127.0.0.1:8788/mvp-pitch-builder.html

## Run Tests

```bash
cd /Users/thomasverdier/modus21-mvp-suite
npm test
```

## Notes

- `OUTREACH_EMAIL.md` and `ROLE_OUTREACH_EMAILS.md` are retained as historical project artifacts.
