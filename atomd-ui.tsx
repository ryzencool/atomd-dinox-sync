// atomd-ui: components that make a panel look like atomd. Copy this file
// as is, like atomd.ts. atomd gives every panel its theme when it opens
// and again when the theme changes. The generated atomd-theme.json gives
// the same defaults to nsh build and nsh dev.
//
// The components wrap nsh/base for keyboard, focus and accessibility.
// Use the same token classes and size helpers in the rest of the panel.

import { Text, token, View } from "nsh";
import type { JSX } from "nsh/jsx-runtime";
import { Button as BaseButton, Input, Progress, Switch } from "nsh/base";

// A size in points as atomd draws it by default, scaled by the live token.
export function radius(size: number): number {
  return size * (token("radius-ui") / 10);
}

export function uiText(size: number): number {
  return size * (token("text-ui") / 13);
}

export function docText(size: number): number {
  return size * (token("text-doc") / 16);
}

type Children = JSX.Element | JSX.Element[] | string | null | undefined | false;

/** A panel's page: atomd's background, 24 in from its edges. */
export function Page(props: { children?: Children; class?: string }) {
  return <View class={`flex-1 gap-4 p-6 bg-background ${props.class ?? ""}`}>{props.children}</View>;
}

/** A heading: 18 pt, semibold. */
export function Heading(props: { children?: Children }) {
  return <Text class="font-semibold text-foreground" style={{ fontSize: uiText(18), lineHeight: uiText(28) }}>{props.children}</Text>;
}

/** Body text: 14 pt. */
export function Body(props: { children?: Children }) {
  return <Text class="text-foreground" style={{ fontSize: uiText(14), lineHeight: uiText(20) }}>{props.children}</Text>;
}

/** Quiet text: help lines, captions; 13 pt. */
export function Muted(props: { children?: Children }) {
  return <Text class="text-(length:--text-ui) text-muted-foreground">{props.children}</Text>;
}

/** A group with a quiet title over it. */
export function Section(props: { title?: string; children?: Children }) {
  return (
    <View class="gap-2">
      {props.title ? <Text class="text-(length:--text-ui) font-medium text-muted-foreground">{props.title}</Text> : null}
      {props.children}
    </View>
  );
}

/** A raised card: atomd's card fill, radius 12. */
export function Card(props: { children?: Children; class?: string }) {
  return (
    <View
      class={`gap-1 bg-card p-4 ${props.class ?? ""}`}
      style={/(?:^|\s|:)!?rounded(?:-|!?(?:\s|$))/.test(props.class ?? "") ? undefined : { borderRadius: radius(12) }}
    >
      {props.children}
    </View>
  );
}

/** A label and its value on one line, as a stat. */
export function Row(props: { label: string; value: () => string }) {
  return (
    <View class="flex-row items-center justify-between py-1">
      <Text class="text-muted-foreground" style={{ fontSize: uiText(14), lineHeight: uiText(20) }}>{props.label}</Text>
      <Text class="font-semibold text-foreground" style={{ fontSize: uiText(14), lineHeight: uiText(20) }}>{props.value()}</Text>
    </View>
  );
}

/** A setting: its label and help on the left, its control on the right. */
export function SettingRow(props: { label: string; help?: string; children?: Children }) {
  return (
    <View class="flex-row items-center gap-4 py-2">
      <View class="flex-1 gap-0.5">
        <Text class="text-foreground" style={{ fontSize: uiText(14), lineHeight: uiText(20) }}>{props.label}</Text>
        {props.help ? <Text class="text-(length:--text-ui) text-muted-foreground">{props.help}</Text> : null}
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
  // An action among others: a hairline pill, as Settings' buttons.
  pill: "h-7.5 px-3 justify-center border border-border hover:bg-accent active:bg-muted disabled:opacity-40",
  // A quiet action: no fill until hovered, as atomd's toolbar buttons.
  ghost: "h-8 px-2 justify-center rounded-(--radius-ui) hover:bg-accent active:bg-muted disabled:opacity-40",
} as const;

const BUTTON_TEXT = {
  primary: "font-medium text-background",
  pill: "text-(length:--text-ui) text-foreground",
  ghost: "text-foreground",
} as const;

/** A button: `primary` for the one action of a part, `pill` (the default)
 * for one among others, `ghost` for a quiet one. */
export function Button(props: {
  label: string;
  onPress: () => void;
  variant?: keyof typeof BUTTON;
  disabled?: boolean;
  /** The id UI tests find it by. */
  testID?: string;
}) {
  const variant = props.variant ?? "pill";
  return (
    <BaseButton
      class={BUTTON[variant]}
      style={variant === "pill" ? { borderRadius: radius(8) } : undefined}
      disabled={props.disabled}
      onPress={props.onPress}
      testID={props.testID}
    >
      <Text class={BUTTON_TEXT[variant]} style={variant === "pill" ? undefined : { fontSize: uiText(14), lineHeight: uiText(20) }}>
        {props.label}
      </Text>
    </BaseButton>
  );
}

/** A text field: 32 high, radius 10, a hairline, as atomd's. */
export function TextField(props: {
  value?: string;
  placeholder?: string;
  onChange?: (text: string) => void;
  onSubmit?: (text: string) => void;
}) {
  return (
    <Input
      class="h-8 px-2.5 rounded-(--radius-ui) border border-border text-foreground"
      style={{ fontSize: uiText(14), lineHeight: uiText(20) }}
      value={props.value}
      placeholder={props.placeholder}
      onChange={props.onChange ? (e) => props.onChange?.(e.value) : undefined}
      onSubmit={props.onSubmit ? (e) => props.onSubmit?.(e.text) : undefined}
    />
  );
}

/** An on/off switch, in atomd's colors. */
export function Toggle(props: { checked: boolean; onChange: (on: boolean) => void; label?: string }) {
  return (
    <Switch
      class="w-9 h-5 rounded-full bg-input checked:bg-primary"
      checked={props.checked}
      onChange={(e) => props.onChange(e.checked)}
      accessibilityLabel={props.label ?? null}
    />
  );
}

/** How far something is: `value` from 0 to 100. */
export function ProgressBar(props: { value: number; label?: string }) {
  return (
    <Progress
      value={props.value}
      accessibilityLabel={props.label ?? null}
      trackClass="h-2 rounded-full bg-muted"
      indicatorClass="h-2 rounded-full bg-primary"
    />
  );
}

/** What shows where there is nothing yet. */
export function Empty(props: { title: string; hint?: string }) {
  return (
    <View class="flex-1 items-center justify-center gap-1 p-6">
      <Text class="font-medium text-foreground" style={{ fontSize: uiText(14), lineHeight: uiText(20) }}>{props.title}</Text>
      {props.hint ? <Text class="text-(length:--text-ui) text-muted-foreground">{props.hint}</Text> : null}
    </View>
  );
}
