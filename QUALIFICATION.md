# Parcel-v1 final evaluation

Decision made before scoring on the M12 merge 46f029b. Select the lowest validation MAE among the five existing Training Facility runs. Linear wins at 5.5500 minutes. Keep the exact M8 fitted coefficients, input order and 1,400 training rows. No refit. The next 400 deliveries were used for selection. Use the last 200 of the seed 42 stream once, with chronological, ID and route separation. Report MAE, RMSE and R² regardless of outcome. No acceptance threshold or real-world deployment claim.

Earlier generators and tests materialised the synthetic stream for splitting, integrity and exclusion checks. Training Facility only used its first 1,800 rows. The smaller 200-row teaching set overlaps the training prefix and cannot qualify this model. No earlier scoring of the final 200 was identified in the repository review. The synthetic source is reproducible, so this is a procedural seal within this repository. It cannot prove absence of access in other copies.

The next commit freezes candidate.json and evaluate.py. The evaluator must exclusively reserve qualification-access.json before opening the final split. An interrupted run consumes the reservation. Never retry on this partition. Future models require new untouched data. Routine builds and tests must only read the aggregate receipt or use unrelated toy examples.

## Closed evaluation

The freeze commit was d86d6ca0fab5e171911d9a1dd4baa1c90245171d. Before opening the test partition, the frozen scoring function reproduced all three existing validation metrics within 1e-10. Commit 96a32c6 recorded the exclusive access receipt and aggregate result. The audit checked partition sizes, chronology, delivery IDs and routes. The guard refuses another evaluation. Do not delete the reservation or run the scorer from an earlier checkout.

|Group|Deliveries|MAE in minutes|RMSE in minutes|R²|
|---|---:|---:|---:|---:|
|Validation|400|5.5500|6.8973|0.9364|
|Final|200|5.1217|6.4271|0.9436|

The fixed linear model missed by about 5.12 minutes on average on these 200 fictional deliveries. The groups differ, so the lower final miss cannot establish an improvement. These summaries cannot show subgroup performance or predict real-world reliability.
