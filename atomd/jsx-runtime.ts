// JSX types for atomd's surfaces: in a file without a pragma, an element
// is one of atomd's (`atomd/elements.ts`), which atomd draws in its theme.
// A panel's file (`kind: "app"`, NSH views) starts with
// `/** @jsxImportSource nsh */`. `atomd plugin sync` rewrites this file.
import type { Child, Key, Node } from "./ui";

export namespace JSX {
  export type Element = Node;
  /** A component returns what a child can be: an element, a list, text, null. */
  export type ElementType = (props: any) => Child;
  export interface IntrinsicElements {}
  export interface IntrinsicAttributes { key?: Key }
  export interface ElementChildrenAttribute { children: {} }
}
