import { defineClay } from "./elements";
import { enhance } from "./enhancements";

// Importing the package is all it takes: the elements get their names, and plain
//  `<button class="clay-button">` the enhancements. To choose the names yourself,
//  import `@byloth/clay-vue/elements` instead: it does nothing until asked to.
defineClay();
enhance();

export { ClayButtonElement, ClayCardElement, defineClay, enhance } from "./elements";
export type { DefineOptions, Elevation, Size, Tone } from "./elements";
