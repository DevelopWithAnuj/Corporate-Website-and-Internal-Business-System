import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cwd } from 'node:process';
import { describe, expect, it } from 'vitest';

const tokensCss = readFileSync(resolve(cwd(), 'src/styles/tokens.css'), 'utf8');

function token(name) {
  const declaration = tokensCss.match(
    new RegExp(`--${name}:\\s*(#[\\da-fA-F]{6})`),
  );
  expect(declaration, `Missing color token --${name}`).not.toBeNull();
  return declaration[1];
}

function luminance(hex) {
  const channels = [1, 3, 5].map((index) => {
    const channel = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(foreground, background) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

describe('design tokens', () => {
  it.each([
    ['primary headings', 'color-primary-900', 'color-white'],
    ['primary links', 'color-primary-700', 'color-white'],
    ['body text', 'color-neutral-900', 'color-white'],
    ['secondary text', 'color-neutral-600', 'color-white'],
    ['accent text', 'color-accent-700', 'color-white'],
    ['success status', 'color-success', 'color-white'],
    ['warning status', 'color-warning', 'color-white'],
    ['danger status', 'color-danger', 'color-white'],
    ['info status', 'color-info', 'color-white'],
    ['headings on accent', 'color-primary-900', 'color-accent-500'],
  ])(
    '%s contrast meets WCAG AA for normal text',
    (_name, foreground, background) => {
      expect(
        contrast(token(foreground), token(background)),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('uses a contrast-safe border for essential controls', () => {
    expect(
      contrast(token('color-neutral-400'), token('color-neutral-50')),
    ).toBeGreaterThanOrEqual(3);
    expect(
      contrast(token('color-neutral-400'), token('color-white')),
    ).toBeGreaterThanOrEqual(3);
  });

  it('self-hosts the licensed Latin font files', () => {
    for (const font of [
      'inter-latin.woff2',
      'poppins-500-latin.woff2',
      'poppins-600-latin.woff2',
      'poppins-700-latin.woff2',
      'OFL-Inter.txt',
      'OFL-Poppins.txt',
    ]) {
      expect(
        existsSync(resolve(cwd(), 'public/fonts', font)),
        `${font} should be present`,
      ).toBe(true);
    }

    expect(tokensCss.match(/font-display:\s*swap/g)).toHaveLength(4);
  });
});
