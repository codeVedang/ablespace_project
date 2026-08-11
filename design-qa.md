# Design QA

## Source truth

- Figma file: `https://www.figma.com/design/obONCFmoTFN27V5H9PHS2X/Assessment-Task?node-id=0-1`
- Primary reference state: authenticated task board with left navigation, top toolbar, four workflow columns, and a dark primary action
- Local source capture used for side-by-side review: `D:\AbleSpace\reference\frames\frame-02.png`
- Final implementation capture: `D:\AbleSpace\docs\images\task-dashboard-desktop.png`

## Viewports and state

| Evidence | Viewport | Pixel ratio | State |
| --- | --- | --- | --- |
| Desktop comparison | 1167 x 900 | 1 | Guest authenticated, board view, Paper theme |
| Desktop final | 1440 x 900 | 1 | Guest authenticated, board view, Paper theme |
| Mobile final | 390 x 844 | 1 | Guest authenticated, board view, Paper theme |

## Full-page and focused evidence

- Full-page comparison: `D:\AbleSpace\reference\qa-source-implementation-comparison-final.png`
- Desktop final: `D:\AbleSpace\reference\qa-dashboard-desktop-final.png`
- Mobile focused state: `D:\AbleSpace\reference\qa-dashboard-mobile-final.png`
- Repository screenshots: `docs/images/task-dashboard-desktop.png` and `docs/images/task-dashboard-mobile.png`

## Comparison history

1. The initial build used a remote Google font during compilation. This was replaced with locally bundled Inter to remove a production network dependency.
2. The initial headless capture ran against the development server and exposed HMR-only behavior. Final evidence was recaptured from the production build.
3. A missing favicon produced a browser resource warning. A source-derived Phosphor icon asset was added and the final console check returned no errors.
4. The same-height Figma and implementation captures were reviewed together. Sidebar proportion, top toolbar, primary-action placement, board density, four-column structure, border treatment, and neutral visual hierarchy were materially aligned.
5. The mobile pass preserved usable controls and task-card density through horizontal workflow scrolling. No clipped primary actions or overlapping content remained.

## Interaction and console checks

- Guest login reaches the seeded workspace and survives refresh.
- Board and list controls switch views.
- Create Task opens the validated task form.
- Theme selection persists after a browser reload.
- API smoke coverage created, moved, and deleted a temporary task.
- Desktop production capture returned zero browser console errors.
- Mobile production capture returned zero browser console errors.

## Severity review

- P0 blockers: none
- P1 major issues: none
- P2 visible fidelity or responsive issues: none
- P3 polish issues: none remaining in the final production evidence

Final result: passed
