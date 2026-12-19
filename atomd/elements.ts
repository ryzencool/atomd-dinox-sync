// The elements of atomd's UI catalog as JSX components, made from the
// catalog: do not edit (`the_template_elements_match_the_catalog`
// rewrites it with ATOMD_BLESS=1). Use them in views, code blocks,
// margin cards, link previews, popovers, modals and settings pages.

import { element } from "./ui";

/** children one under another */
export const Column = element("Column", { children: true } as const);

/** a free box: its style says how it looks and lays out its children (a hero, a tile, a glass panel); pressed, `press` */
export const Box = element("Box", { children: true } as const);

/** children side by side, centered across */
export const Row = element("Row", { children: true } as const);

/** a screen at a device's size (a design); at the root, a board draws the file as that screen */
export const Frame = element("Frame", { children: true } as const);

/** a bordered card */
export const Card = element("Card", { children: true } as const);

/** a message bubble on the right */
export const Bubble = element("Bubble", { children: true } as const);

/** the box around a message input */
export const Composer = element("Composer", { children: true } as const);

/** a paragraph of text */
export const Text = element("Text", { text: "text" } as const);

/** an icon */
export const Icon = element("Icon", {  } as const);

/** a small label */
export const Chip = element("Chip", { text: "text" } as const);

/** an activity line */
export const Status = element("Status", { text: "text" } as const);

/** what an empty view says */
export const Empty = element("Empty", {  } as const);

/** a find and replace preview */
export const Diff = element("Diff", {  } as const);

/** a line across */
export const Divider = element("Divider", {  } as const);

/** a button */
export const Button = element("Button", { text: "label" } as const);

/** a button showing an icon */
export const IconButton = element("IconButton", {  } as const);

/** a text field; Return submits it. Unbound, it empties as its text goes out; bound, it keeps its text. `key` runs for each key typed in it: {key: "a" | "Enter" | "Backspace" | " " | …, value: its text after, count: keys so far} */
export const Input = element("Input", {  } as const);

/** Markdown, read only */
export const Markdown = element("Markdown", { text: "text" } as const);

/** an image */
export const Image = element("Image", {  } as const);

/** a table; a cell is text, a number or { "element": id } */
export const Table = element("Table", {  } as const);

/** an interactive grid over a list of records: sorts by a header's press, searches, pages, selects rows, and edits cells in place (bind `data` so edits write back; `change` runs for each edit) */
export const DataTable = element("DataTable", {  } as const);

/** with `pressed`, a button that stays pressed (as a bold button); with `value`, a switch */
export const Toggle = element("Toggle", {  } as const);

/** a checkbox */
export const Checkbox = element("Checkbox", {  } as const);

/** one of a list of options, picked from a menu */
export const Select = element("Select", {  } as const);

/** a number picked by dragging */
export const Slider = element("Slider", {  } as const);

/** a filled bar */
export const Progress = element("Progress", {  } as const);

/** a chart drawn from data (its look's box keys style the box around it) */
export const Chart = element("Chart", {  } as const);

/** a picture made of Shapes (its children, each a Shape): a scene of its own size, scaled to the width it is shown at; flat, or isometric (a room, a map, a board seen from above at an angle) */
export const Drawing = element("Drawing", { children: true } as const);

/** one shape of a Drawing (its parent is a Drawing, or a Shape of kind group); positions are the Drawing's points */
export const Shape = element("Shape", { children: true } as const);

/** a 3D scene: solids on a ground under one light, seen by a camera a drag turns about its target (a model of a product, a room, a stack of data in 3D) */
export const Scene3D = element("Scene3D", {  } as const);

/** a short video played in place, made of clips on tracks: json-render's Remotion spec (an intro, a recap, an animated story of data) */
export const Timeline = element("Timeline", {  } as const);

/** children down (vertical) or across (horizontal) */
export const Stack = element("Stack", { children: true } as const);

/** children in columns of equal width, row after row */
export const Grid = element("Grid", { children: true } as const);

/** a line between things */
export const Separator = element("Separator", {  } as const);

/** a title */
export const Heading = element("Heading", { text: "text" } as const);

/** tabs over their panes: child i is tab i's pane */
export const Tabs = element("Tabs", { children: true } as const);

/** sections that open and close: item i's content is its text, or child i */
export const Accordion = element("Accordion", { children: true } as const);

/** a title that shows and hides its children */
export const Collapsible = element("Collapsible", { children: true } as const);

/** a dialog over the page while open; its children inside, its `footer` slot at the bottom */
export const Dialog = element("Dialog", { children: true, slots: ["footer"] } as const);

/** a panel sliding in from an edge while open; its children inside, its `footer` slot at the bottom */
export const Drawer = element("Drawer", { children: true, slots: ["footer"] } as const);

/** its children one at a time, with arrows and dots */
export const Carousel = element("Carousel", { children: true } as const);

/** a person's picture, else their initials */
export const Avatar = element("Avatar", {  } as const);

/** a small status label */
export const Badge = element("Badge", { text: "text" } as const);

/** a callout: a title and a message */
export const Alert = element("Alert", { children: true } as const);

/** a grey shape where something is loading */
export const Skeleton = element("Skeleton", {  } as const);

/** something is going on */
export const Spinner = element("Spinner", {  } as const);

/** its children (or `text`) with `content` shown on hover */
export const Tooltip = element("Tooltip", { children: true } as const);

/** a button (`trigger`) opening a card with its children (or `content`) */
export const Popover = element("Popover", { children: true } as const);

/** a text field of several lines; `key` runs for each key typed in it, as an Input's */
export const Textarea = element("Textarea", {  } as const);

/** one of a few options, one under another */
export const Radio = element("Radio", {  } as const);

/** on or off */
export const Switch = element("Switch", {  } as const);

/** underlined text that opens `href` (a note, a file or an address); `press` runs first, and `preventDefault` keeps it from opening */
export const Link = element("Link", { text: "label" } as const);

/** a button opening a menu; picking an item sets `value` and fires `select` */
export const DropdownMenu = element("DropdownMenu", { text: "label" } as const);

/** buttons that stay pressed: one (single) or any (multiple) */
export const ToggleGroup = element("ToggleGroup", {  } as const);

/** buttons joined in a row; the one pressed is `selected` */
export const ButtonGroup = element("ButtonGroup", {  } as const);

/** page numbers with previous and next */
export const Pagination = element("Pagination", {  } as const);

/** one of a few options side by side, in a track */
export const Segmented = element("Segmented", {  } as const);

/** a color picked from swatches */
export const ColorPicker = element("ColorPicker", {  } as const);

/** a day picked from a month's calendar: a button showing it, opening the calendar (previous and next month, Today, Clear) */
export const DatePicker = element("DatePicker", {  } as const);
