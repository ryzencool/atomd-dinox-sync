/** @jsxImportSource nsh */
// atomd/panel: components that make a panel look like atomd, under the
// names and props of atomd's catalog (`Column`, `Row`, `Card`, `Text`,
// `Button`…), so a component moves between a view and a panel by changing
// its import. `Page`, `Section`, `Field` and `SettingRow` are a panel's
// own (a test keeps the rest to the catalog's names). atomd gives every panel its theme when it opens and again
// when the theme changes; atomd/theme.json gives the same defaults to
// nsh build and nsh dev. `atomd plugin sync` rewrites this file.
//
// The components wrap nsh/base for keyboard, focus and accessibility.
// Use the same token classes and size helpers in the rest of the panel.

import { Text as NshText, token, View } from "nsh";
import type { JSX } from "nsh/jsx-runtime";
import { Button as BaseButton, Checkbox as BaseCheckbox, Input as BaseInput, Progress as BaseProgress, Switch as BaseSwitch } from "nsh/base";

// A corner written as atomd draws it by default, drawn at its role of the
// theme's shape scale (radius-xs..xl), as atomd draws its own corners.
// Each role: its token, its default and the sizes below which it is it.
const CORNERS: [string, number, number][] = [
  ["radius-xs", 4, 5.5],
  ["radius-sm", 8, 9.5],
  ["radius-md", 12, 13],
  ["radius-lg", 16, 20],
  ["radius-xl", 28, Infinity],
];
const LINES: [string, number, number][] = [
  ["line-thin", 0.5, 0.75],
  ["line", 1, 1.5],
  ["line-thick", 2, Infinity],
];

// The role tokens (`radius-*`, `line-*`) are atomd's, not in NSH's typed set.
const role = (name: string): number => Number((token as (name: string) => unknown)(name));

function scaled(roles: [string, number, number][], size: number): number {
  const [name, base] = roles.find(([, , below]) => size < below)!;
  return size * (role(name) / base);
}

export function radius(size: number): number {
  return scaled(CORNERS, size);
}

// A line written `width` wide (0.5, 1, 2), drawn at line-thin, line or
// line-thick.
export function line(width: number): number {
  return scaled(LINES, width);
}

// A capsule's corners (a switch, a chip, a pill button): the theme's
// radius-full, round ends by default. A dot or an avatar that is a circle
// by what it means keeps rounded-full.
export function pill(): number {
  return role("radius-full");
}

export function uiText(size: number): number {
  return size * (token("text-ui") / 13);
}

export function docText(size: number): number {
  return size * (token("text-doc") / 16);
}

type Children = JSX.Element | JSX.Element[] | string | number | null | undefined | false;
type Tone = "muted" | "faint" | "danger" | "accent";

const TONE: Record<Tone | "default", string> = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  faint: "text-faint-foreground",
  danger: "text-destructive",
  accent: "text-primary-text",
};
const SIZE = { xs: 11, sm: 12, base: 13, lg: 16 } as const;
const textStyle = (size: keyof typeof SIZE) => ({ fontSize: uiText(SIZE[size]), lineHeight: uiText(SIZE[size] * 1.45) });

/** A panel's page: atomd's background, 24 in from its edges. */
export function Page(props: { children?: Children; className?: string }) {
  return <View class={`flex-1 gap-4 p-6 bg-background ${props.className ?? ""}`}>{props.children}</View>;
}

/** Children one under another, `gap` apart (8). */
export function Column(props: { gap?: number; children?: Children; className?: string }) {
  return <View class={`flex-col ${props.className ?? ""}`} style={{ gap: props.gap ?? 8 }}>{props.children}</View>;
}

const JUSTIFY = { start: "justify-start", center: "justify-center", end: "justify-end", between: "justify-between" } as const;
/** Children side by side, centered across, `gap` apart (8). */
export function Row(props: { gap?: number; justify?: keyof typeof JUSTIFY; children?: Children; className?: string }) {
  return (
    <View class={`flex-row items-center ${JUSTIFY[props.justify ?? "start"]} ${props.className ?? ""}`} style={{ gap: props.gap ?? 8 }}>
      {props.children}
    </View>
  );
}

/** A raised card: atomd's card fill, radius 12. */
export function Card(props: { gap?: number; children?: Children; className?: string }) {
  return (
    <View
      class={`bg-card p-4 ${props.className ?? ""}`}
      style={{ gap: props.gap ?? 4, ...(/(?:^|\s|:)!?rounded(?:-|!?(?:\s|$))/.test(props.className ?? "") ? {} : { borderRadius: radius(12) }) }}
    >
      {props.children}
    </View>
  );
}

/** A paragraph: `text` or its children, in a tone, size and weight. */
export function Text(props: {
  text?: string | number; children?: Children; tone?: Tone; size?: "xs" | "sm" | "lg";
  weight?: "medium" | "semibold"; mono?: boolean; strike?: boolean; center?: boolean;
}) {
  const cls = [
    TONE[props.tone ?? "default"],
    props.weight === "semibold" ? "font-semibold" : props.weight === "medium" ? "font-medium" : "",
    props.mono ? "font-mono" : "", props.strike ? "line-through" : "", props.center ? "text-center" : "",
  ].join(" ");
  return <NshText class={cls} style={textStyle(props.size ?? "base")}>{props.text ?? props.children}</NshText>;
}

/** A title: `text` or its children; `h1` to `h4` (h2). */
export function Heading(props: { text?: string; children?: Children; level?: "h1" | "h2" | "h3" | "h4" }) {
  const size = { h1: 22, h2: 18, h3: 15, h4: 13 }[props.level ?? "h2"];
  return <NshText class="font-semibold text-foreground" style={{ fontSize: uiText(size), lineHeight: uiText(size * 1.4) }}>{props.text ?? props.children}</NshText>;
}

/** A group with a quiet title over it. */
export function Section(props: { title?: string; children?: Children }) {
  return (
    <View class="gap-2">
      {props.title ? <NshText class="text-(length:--text-ui) font-medium text-muted-foreground">{props.title}</NshText> : null}
      {props.children}
    </View>
  );
}

/** A label and its value on one line, as a stat. */
export function Field(props: { label: string; value: string | number }) {
  return (
    <View class="flex-row items-center justify-between py-1">
      <NshText class="text-muted-foreground" style={textStyle("base")}>{props.label}</NshText>
      <NshText class="font-semibold text-foreground" style={textStyle("base")}>{props.value}</NshText>
    </View>
  );
}

/** A setting: its label and help on the left, its control on the right. */
export function SettingRow(props: { label: string; help?: string; children?: Children }) {
  return (
    <View class="flex-row items-center gap-4 py-2">
      <View class="flex-1 gap-0.5">
        <NshText class="text-foreground" style={textStyle("base")}>{props.label}</NshText>
        {props.help ? <NshText class="text-(length:--text-ui) text-muted-foreground">{props.help}</NshText> : null}
      </View>
      {props.children}
    </View>
  );
}

/** A hairline between parts. */
export function Divider() {
  return <View class="h-px bg-border" />;
}

const BUTTON = {
  // The one action of a part: ink on the page, as atomd's primary button.
  primary: "h-8 min-w-18 px-3 items-center justify-center rounded-(--radius-ui) bg-foreground active:translate-y-px disabled:opacity-40",
  // A filled quiet action.
  secondary: "h-7.5 px-3 justify-center bg-secondary hover:bg-accent active:bg-muted disabled:opacity-40",
  // An action among others: a hairline pill, as Settings' buttons.
  outline: "h-7.5 px-3 justify-center border border-border hover:bg-accent active:bg-muted disabled:opacity-40",
  // A quiet action: no fill until hovered, as atomd's toolbar buttons.
  ghost: "h-8 px-2 justify-center rounded-(--radius-ui) hover:bg-accent active:bg-muted disabled:opacity-40",
  // One that deletes or can't be taken back.
  danger: "h-7.5 px-3 justify-center border border-border hover:bg-accent active:bg-muted disabled:opacity-40",
} as const;

const BUTTON_TEXT = {
  primary: "font-medium text-background",
  secondary: "text-(length:--text-ui) text-secondary-foreground",
  outline: "text-(length:--text-ui) text-foreground",
  ghost: "text-foreground",
  danger: "text-(length:--text-ui) text-destructive",
} as const;

/** A button: `primary` for the one action of a part, `outline` (the
 * default) for one among others, `ghost` for a quiet one, `danger` for
 * one that can't be taken back. */
export function Button(props: {
  label: string;
  onPress: () => void;
  variant?: keyof typeof BUTTON;
  disabled?: boolean;
  /** The id UI tests find it by. */
  testID?: string;
}) {
  const variant = props.variant ?? "outline";
  const rounded = variant === "primary" || variant === "ghost";
  return (
    <BaseButton
      class={BUTTON[variant]}
      style={rounded ? undefined : { borderRadius: radius(8) }}
      disabled={props.disabled}
      onPress={props.onPress}
      testID={props.testID}
    >
      <NshText class={BUTTON_TEXT[variant]} style={rounded ? textStyle("base") : undefined}>
        {props.label}
      </NshText>
    </BaseButton>
  );
}

/** A text field: 32 high, radius 10, a hairline, as atomd's. */
export function Input(props: {
  value?: string;
  placeholder?: string;
  onChange?: (text: string) => void;
  onSubmit?: (text: string) => void;
}) {
  return (
    <BaseInput
      class="h-8 px-2.5 rounded-(--radius-ui) border border-border text-foreground"
      style={textStyle("base")}
      value={props.value}
      placeholder={props.placeholder}
      onChange={props.onChange ? (e) => props.onChange?.(e.value) : undefined}
      onSubmit={props.onSubmit ? (e) => props.onSubmit?.(e.text) : undefined}
    />
  );
}

/** On or off, in atomd's colors. */
export function Switch(props: { checked: boolean; onChange: (on: boolean) => void; label?: string }) {
  return (
    <BaseSwitch
      class="w-9 h-5 rounded-(--radius-full) bg-input checked:bg-primary"
      checked={props.checked}
      onChange={(e) => props.onChange(e.checked)}
      accessibilityLabel={props.label ?? null}
    />
  );
}

/** A checkbox with its label beside it; pressing the label checks it too. */
export function Checkbox(props: { checked: boolean; onChange: (on: boolean) => void; label?: string }) {
  return (
    <View class="flex-row items-center gap-2">
      <BaseCheckbox checked={props.checked} onChange={(e) => props.onChange(e.checked)} accessibilityLabel={props.label ?? null} />
      {props.label ? (
        <View class="shrink" onPress={() => props.onChange(!props.checked)}>
          <NshText class="text-foreground" style={textStyle("base")}>{props.label}</NshText>
        </View>
      ) : null}
    </View>
  );
}

/** How far something is: `value` of `max` (100). */
export function Progress(props: { value: number; max?: number; label?: string }) {
  return (
    <BaseProgress
      value={(props.value / (props.max ?? 100)) * 100}
      accessibilityLabel={props.label ?? null}
      trackClass="h-2 rounded-(--radius-full) bg-muted"
      indicatorClass="h-2 rounded-(--radius-full) bg-primary"
    />
  );
}

const BADGE = {
  default: ["bg-primary", "text-primary-foreground"],
  secondary: ["bg-secondary", "text-secondary-foreground"],
  outline: ["border border-border", "text-foreground"],
  destructive: ["bg-destructive/15", "text-destructive"],
  success: ["bg-success/15", "text-success"],
  warning: ["bg-callout-warning/15", "text-callout-warning"],
} as const;

/** A small status label (`secondary`). */
export function Badge(props: { text: string; variant?: keyof typeof BADGE }) {
  const [fill, ink] = BADGE[props.variant ?? "secondary"];
  return (
    <View class={`self-start px-2 py-0.5 ${fill}`} style={{ borderRadius: pill() }}>
      <NshText class={ink} style={textStyle("xs")}>{props.text}</NshText>
    </View>
  );
}

const ALERT = {
  info: "text-foreground",
  success: "text-success",
  warning: "text-callout-warning",
  error: "text-destructive",
} as const;

/** A notice in the page: a title and a message, in the color of its `type` (`info`). */
export function Alert(props: { title?: string; message?: string; type?: keyof typeof ALERT }) {
  return (
    <View class="gap-0.5 border border-border bg-card px-3 py-2.5" style={{ borderRadius: radius(10) }}>
      {props.title ? <NshText class={`font-medium ${ALERT[props.type ?? "info"]}`} style={textStyle("base")}>{props.title}</NshText> : null}
      {props.message ? <NshText class="text-muted-foreground" style={textStyle("sm")}>{props.message}</NshText> : null}
    </View>
  );
}

/** A grey shape where something is loading. */
export function Skeleton(props: { height?: number }) {
  return <View class="bg-muted" style={{ height: props.height ?? 18, borderRadius: radius(4) }} />;
}

/** What shows where there is nothing yet: a title and a line under it. */
export function Empty(props: { title: string; text?: string }) {
  return (
    <View class="flex-1 items-center justify-center gap-1 p-6">
      <NshText class="font-medium text-foreground" style={textStyle("base")}>{props.title}</NshText>
      {props.text ? <NshText class="text-(length:--text-ui) text-muted-foreground">{props.text}</NshText> : null}
    </View>
  );
}
