export type Size = "small" | "medium" | "large";
export type Elevation = "sunk" | "none" | "low" | "medium" | "high";

/** `neutral` is made of the surface itself, `primary` is whatever the theme says. */
export type Tone = "primary" | "neutral" | "coral" | "sun" | "mint" | "lilac" | "rose" |
    "success" | "warning" | "danger" | "info";

/** Only the ones you type in: checkboxes, ranges & co. aren't wells of text. */
export type InputType = "text" | "email" | "password" | "search" | "tel" | "url" | "number" |
    "date" | "datetime-local" | "month" | "time" | "week";
