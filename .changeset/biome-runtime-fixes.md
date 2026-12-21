---
'@elhub/ds-components': patch
---

Call `useId()` unconditionally in form components (`Checkbox`, `CheckboxGroup`, `Radio`, `RadioGroup`, `FormItem`, `ComboboxProvider`)
and set `type="button"` on non-submit buttons (such as the `Alert` close button).
