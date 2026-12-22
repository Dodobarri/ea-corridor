import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

type RGB = [number, number, number];

const css = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
const feed = readFileSync(resolve(process.cwd(), "src/components/SignalFeed.tsx"), "utf8");

function hex(value: string): RGB {
  const match = value.match(/^#([0-9a-f]{6})$/i);
  if (!match) throw new Error(`Expected six-digit hex color: ${value}`);
  return [0, 2, 4].map((offset) => parseInt(match[1]!.slice(offset, offset + 2), 16) / 255) as RGB;
}

function primitive(name: string): RGB {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"));
  if (!match) throw new Error(`Missing color primitive ${name}`);
  return hex(match[1]!);
}

function mix(foreground: RGB, background: RGB, ratio: number): RGB {
  return foreground.map(
    (channel, index) => ratio * channel + (1 - ratio) * background[index]!,
  ) as RGB;
}

function luminance([r, g, b]: RGB): number {
  const linear = (channel: number) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrast(a: RGB, b: RGB): number {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function tokenRatio(token: "--border" | "--input", mode: "dark" | "light"): number {
  const block =
    mode === "dark"
      ? css.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1]
      : css.match(/:root\.light\s*\{([\s\S]*?)\n\}/)?.[1];
  if (!block) throw new Error(`Missing ${mode} token block`);
  const declaration = block.match(
    new RegExp(`${token}:\\s*color-mix\\(in srgb, var\\(--([a-z-]+)\\) (\\d+)%, transparent\\)`),
  );
  if (!declaration) throw new Error(`Missing ${mode} ${token} declaration`);
  const background = mode === "dark" ? primitive("brand-ink") : primitive("brand-paper");
  const foreground = primitive(declaration[1]!);
  return contrast(mix(foreground, background, Number(declaration[2]) / 100), background);
}

describe("contrast and motion guards", () => {
  it("keeps dark and light control boundaries at or above 3:1", () => {
    for (const mode of ["dark", "light"] as const) {
      expect(tokenRatio("--border", mode), `${mode} border`).toBeGreaterThanOrEqual(3);
      expect(tokenRatio("--input", mode), `${mode} input`).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps secondary text above 4.5:1 and does not reduce placeholder opacity", () => {
    expect(contrast(primitive("brand-secondary"), primitive("brand-ink"))).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(
      contrast(primitive("brand-secondary-light"), primitive("brand-paper")),
    ).toBeGreaterThanOrEqual(4.5);
    expect(feed).toContain("placeholder:text-muted-foreground ");
    expect(feed).not.toContain("placeholder:text-muted-foreground/");
  });

  it("retains a global reduced-motion rule", () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(css).toMatch(/animation-duration:\s*0\.01ms !important/);
    expect(css).toMatch(/transition-duration:\s*0\.01ms !important/);
  });
});
