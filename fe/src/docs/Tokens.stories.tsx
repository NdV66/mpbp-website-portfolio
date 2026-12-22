// Token reference, generated from the same TypeScript source as the CSS custom properties,
// so it can never drift from what the components actually use.
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import {
  breakpoints,
  colors,
  durations,
  radii,
  shadows,
  spaceName,
  spacing,
  textStyles,
  zIndex,
} from '@styles/tokens';
import { textSize } from '@styles/tokens/typography';

const kebab = (value: string): string => value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const page: CSSProperties = {
  padding: 'var(--space-6)',
  color: 'var(--color-ink)',
  font: 'var(--text-body-font)',
};
const grid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(12rem, 1fr))',
  gap: 'var(--space-4)',
};
const card: CSSProperties = {
  overflow: 'hidden',
  border: '1px solid var(--color-line)',
  borderRadius: 'var(--radius-xl)',
  background: 'var(--color-paper)',
};
const caption: CSSProperties = { padding: 'var(--space-3)', font: 'var(--text-small-font)' };
const code: CSSProperties = { color: 'var(--color-muted)', fontFamily: 'monospace' };

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={page}>
      <h1 style={{ margin: '0 0 var(--space-5)', font: 'var(--text-h2-font)' }}>{title}</h1>
      {children}
    </div>
  );
}

function Colors() {
  return (
    <Page title="Colors">
      <div style={grid}>
        {Object.entries(colors).map(([key, value]) => (
          <div key={key} style={card}>
            <div
              style={{
                blockSize: '5rem',
                background: `var(--color-${kebab(key)})`,
                borderBlockEnd: '1px solid var(--color-line)',
              }}
            />
            <div style={caption}>
              <strong>{key}</strong>
              <div style={code}>{value}</div>
              <div style={code}>--color-{kebab(key)}</div>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}

function Typography() {
  return (
    <Page title="Typography">
      {Object.entries(textStyles).map(([key, style]) => (
        <div
          key={key}
          style={{
            padding: 'var(--space-4) 0',
            borderBlockEnd: '1px solid var(--color-line)',
          }}
        >
          <div
            style={{
              font: `var(--text-${kebab(key)}-font)`,
              letterSpacing: `var(--text-${kebab(key)}-letter-spacing)`,
              textTransform: 'uppercase' in style ? 'uppercase' : 'none',
            }}
          >
            Timber windows and doors, handmade locally
          </div>
          <div style={{ ...code, font: 'var(--text-small-font)' }}>
            {key} · {style.family} {style.weight} · {textSize(style)} / {style.lineHeight} · --text-
            {kebab(key)}-font
          </div>
        </div>
      ))}
    </Page>
  );
}

function Spacing() {
  return (
    <Page title="Spacing">
      <p style={{ marginBlockStart: 0, color: 'var(--color-muted)' }}>
        Keys are ordinals, not multiples: 5 is 24 px, 6 is 32 px. Half steps (1.5, 2.5, 3.5, 4.5,
        6.5) exist because Figma uses 6, 10, 14, 18 and 26 px.
      </p>
      {Object.entries(spacing).map(([key, value]) => (
        <div
          key={key}
          style={{
            display: 'flex',
            gap: 'var(--space-4)',
            alignItems: 'center',
            marginBlock: 'var(--space-2)',
          }}
        >
          <code style={{ ...code, inlineSize: '9rem' }}>--space-{spaceName(key)}</code>
          <div
            style={{
              inlineSize: `var(--space-${spaceName(key)})`,
              blockSize: '1rem',
              background: 'var(--color-accent)',
            }}
          />
          <span style={code}>{value}</span>
        </div>
      ))}
    </Page>
  );
}

function Radii() {
  return (
    <Page title="Radii">
      <div style={grid}>
        {Object.entries(radii).map(([key, value]) => (
          <div key={key} style={{ ...card, padding: 'var(--space-4)' }}>
            <div
              style={{
                blockSize: '5rem',
                background: 'var(--color-stone)',
                border: '1px solid var(--color-line)',
                borderRadius: `var(--radius-${key})`,
              }}
            />
            <div style={{ ...caption, paddingInline: 0 }}>
              <strong>{key}</strong>
              <div style={code}>
                {value} · --radius-{key}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}

function Effects() {
  return (
    <Page title="Shadows, motion and layers">
      <h2 style={{ font: 'var(--text-h3-font)' }}>Shadows</h2>
      <div style={{ ...grid, background: 'var(--color-stone)', padding: 'var(--space-5)' }}>
        {Object.entries(shadows).map(([key, value]) => (
          <div
            key={key}
            style={{
              padding: 'var(--space-5)',
              borderRadius: 'var(--radius-3xl)',
              background: 'var(--color-paper)',
              boxShadow: `var(--shadow-${kebab(key)})`,
            }}
          >
            <strong>{key}</strong>
            <div style={code}>--shadow-{kebab(key)}</div>
            <div style={code}>{value}</div>
          </div>
        ))}
      </div>
      <h2 style={{ font: 'var(--text-h3-font)' }}>Motion</h2>
      {Object.entries(durations).map(([key, value]) => (
        <div key={key} style={code}>
          --duration-{key}: {value}
        </div>
      ))}
      <div style={code}>--ease-standard (all transitions; reduced motion is handled globally)</div>
      <h2 style={{ font: 'var(--text-h3-font)' }}>Layers</h2>
      {Object.entries(zIndex).map(([key, value]) => (
        <div key={key} style={code}>
          --z-{kebab(key)}: {value}
        </div>
      ))}
    </Page>
  );
}

function Layout() {
  return (
    <Page title="Layout">
      <h2 style={{ font: 'var(--text-h3-font)' }}>Breakpoints</h2>
      <p style={{ color: 'var(--color-muted)' }}>
        Custom properties cannot be used in media queries, so CSS writes the value in rem:
        <code> @media (width &gt;= 48rem)</code>.
      </p>
      {Object.entries(breakpoints).map(([key, px]) => (
        <div key={key} style={code}>
          {key}: {px}px = {px / 16}rem
        </div>
      ))}
      <h2 style={{ font: 'var(--text-h3-font)' }}>Page frame</h2>
      <div style={code}>--container-max: 75rem (1200px column)</div>
      <div style={code}>--gutter: fluid 20px (375) to 120px (1440)</div>
      <div style={code}>--section-padding-y: fluid 64px (375) to 112px (1440)</div>
    </Page>
  );
}

const meta = {
  title: 'Foundations/Tokens',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ColorPalette: Story = { name: 'Colors', render: () => <Colors /> };
export const TypeScale: Story = { name: 'Typography', render: () => <Typography /> };
export const SpacingScale: Story = { name: 'Spacing', render: () => <Spacing /> };
export const BorderRadii: Story = { name: 'Radii', render: () => <Radii /> };
export const EffectsAndMotion: Story = {
  name: 'Shadows, motion, layers',
  render: () => <Effects />,
};
export const PageLayout: Story = { name: 'Layout', render: () => <Layout /> };
