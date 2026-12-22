# Architecture
Python 3.12 generates a versioned-by-Git fixture in src/data.json. Vite bundles the fixture and the React TypeScript shell into hashed local assets. src/pipeline.ts infers Dataset from JSON. processRows returns a one-based row, record, duplicate flag and kept flag per occurrence. The UI keeps dataset, occurrence, station and switch state separate. The same switch indexes the recorded trace. No browser regression fit takes place.

## Storage and offline behaviour
The build script generates a worker with the asset list. Installation waits for the whole cache. Normal worker activation waits for old tabs to close, then removes older Refinery caches. Serve at a dedicated origin root. First load requires connectivity. Clearing site data or browser eviction can remove both cache and history.

Small JSON snapshots use localStorage runs1 and learning1. Snapshots store size, seed, prediction, switch, ISO date and results. Restore uses current M1 fixtures. Bump keys or migrate before changing benchmark semantics. Malformed learning imports fail before replacement. Future large datasets belong in IndexedDB with cancellation and worker processing. A later optional Python adapter must emit the same contracts and identify its runtime.

## Interface
Graphite #0d1116 and slate #161c23 support high-contrast labels. Amber marks selection and actions, teal marks flow and retained results. Reserve red for errors. Use native controls, visible focus, headings, text alternatives, status regions and motion preferences. The horizontal factory becomes a vertical line with collapsible inspection at 740px. Decorative SVG machines are hidden from assistive technology. Chart values come from validation residuals.
