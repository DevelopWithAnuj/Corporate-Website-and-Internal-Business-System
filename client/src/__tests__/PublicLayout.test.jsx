import { fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import ProductsDisclosure from '../components/ProductsDisclosure.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';

describe('PublicLayout', () => {
  it('puts the skip link first and omits unconfigured company details', () => {
    const { container } = render(
      <PublicLayout>
        <h1>Sample page</h1>
      </PublicLayout>,
    );

    expect(container.querySelector('a')).toHaveTextContent(
      'Skip to main content',
    );
    const logoLink = screen.getByRole('link', {
      name: 'URJAVYA POWER PRIVATE LIMITED',
    });
    expect(logoLink).toHaveAttribute('href', '/');
    expect(logoLink.querySelector('img')).toHaveAttribute(
      'src',
      '/favicons/android-chrome-192x192.png',
    );
    expect(screen.queryByRole('link', { name: /WhatsApp/ })).toBeNull();
    expect(container.querySelector('a[href^="tel:"]')).toBeNull();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(screen.getByText('Privacy Policy content pending')).toBeVisible();
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { name: 'Sample page' }),
    );
  });

  it('renders only the configured product categories in the disclosure', () => {
    render(
      <ProductsDisclosure
        categories={[{ href: '/products/sample', name: 'Sample category' }]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Products/ }));
    expect(
      screen.getByRole('link', { name: 'Sample category' }),
    ).toHaveAttribute('href', '/products/sample');
  });

  it('opens the mobile dialog, expands Products, and closes on Escape', () => {
    render(
      <PublicLayout>
        <h1>Sample page</h1>
      </PublicLayout>,
    );

    const menuButton = screen.getByRole('button', { name: 'Menu' });
    menuButton.focus();
    fireEvent.click(menuButton);

    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    const dialog = screen.getByRole('dialog', {
      name: 'URJAVYA POWER PRIVATE LIMITED',
    });
    expect(dialog).toBeVisible();
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');

    const productsButton = within(dialog).getByRole('button', {
      name: /Products/,
    });
    fireEvent.click(productsButton);
    expect(productsButton).toHaveAttribute('aria-expanded', 'true');
    expect(
      within(dialog).getByText(
        'Product categories will appear here when available.',
      ),
    ).toBeVisible();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });

  it('has no axe violations in the public shell', async () => {
    const { container } = render(
      <PublicLayout>
        <h1>Sample page</h1>
      </PublicLayout>,
    );
    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });

    expect(results.violations).toEqual([]);
  });
});
