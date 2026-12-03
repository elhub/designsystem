---
'@elhub/ds-components': patch
---

Make the dependencies compatible with React 19. Popover now uses `@floating-ui/react-dom` for positioning instead of `react-popper`, which does not support React 19. The minimum versions of `@radix-ui/react-select`, `@radix-ui/react-tabs`, `@radix-ui/react-toggle-group` and `react-modal` now support React 19.
