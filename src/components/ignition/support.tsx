import { Component, type ReactNode } from "react";

/** Catches a failed 3D scene, so the page can show something else instead. */
export class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** "lite" is for phones and tablets: a lighter car and no effects. */
export function support3D(): "full" | "lite" | "none" {
  try {
    if (!document.createElement("canvas").getContext("webgl2")) return "none";
  } catch {
    return "none";
  }
  return window.matchMedia("(pointer: coarse)").matches ? "lite" : "full";
}
