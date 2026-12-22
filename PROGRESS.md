# M0 and M1 review
Foundation, navigation, offline static build and first delivery lesson implemented. The benchmark, Python teaching source, charts, marked recognition, local history and export work without a live Python service. M2–M13 remain planned.

With seed 42, the full case has 1,400 clean training deliveries, 140 added copies and 400 validation rows. Removing copies raised validation MAE from 5.53159 to 5.55003 minutes. This small difference is specific to the sample and model. It gives no general rule for the direction of a change.

Local review used Node 24, Python 3.12 and Chromium. Four Vitest and three unittest cases passed. The production build and simulated browser checks are described in TESTING.md. Review found a cache variation miss on offline reload and a possible partial-day boundary for custom sizes. Restricted worker matching to bundled assets and generator sizes to complete partition blocks. No physical Apple hardware, screen reader session, deployment or paid CI was used.

See [phone](evidence/390.png), [tablet](evidence/820.png), [desktop](evidence/1440.png) and [assessment](evidence/assessment.png). Next gate is local ingestion with schema inspection and recoverable errors.
