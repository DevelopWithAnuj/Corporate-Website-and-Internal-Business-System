import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App.jsx';

describe('App', () => {
  it('renders the site name and placeholder message', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'URJAVYA POWER PRIVATE LIMITED',
      }),
    ).toBeVisible();
    expect(screen.getByText('Website under construction.')).toBeVisible();
    expect(
      screen.getByRole('img', {
        name: '3D rendering of a modern home with rooftop solar panels and a rooftop garden',
      }),
    ).toHaveAttribute('width', '768');
    expect(
      screen.getByRole('link', { name: 'Solar Panels PNGs by Vecteezy' }),
    ).toHaveAttribute('href', 'https://www.vecteezy.com/free-png/solar-panels');
  });

  it('renders the token showcase only on its development path', () => {
    window.history.pushState({}, '', '/_dev/tokens');
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Design token showcase' }),
    ).toBeVisible();
    expect(screen.getByText('Neutral 400 · control border')).toBeVisible();
    expect(
      screen
        .getByText('Primary 900')
        .closest('li')
        .querySelector('[aria-hidden="true"]'),
    ).toHaveAttribute(
      'style',
      expect.stringContaining('var(--color-primary-900)'),
    );

    window.history.pushState({}, '', '/');
  });

  it('renders the component showcase only on its development path', () => {
    window.history.pushState({}, '', '/_dev/components');
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Base component showcase' }),
    ).toBeVisible();
    window.history.pushState({}, '', '/');
  });
});
