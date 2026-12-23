import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import Input from '../components/Input.jsx';
import Modal from '../components/Modal.jsx';
import Pagination from '../components/Pagination.jsx';
import ComponentShowcase from '../dev/ComponentShowcase.jsx';

describe('base components', () => {
  it('keeps a leading icon decorative and the input label accessible', () => {
    render(
      <FormField id="email" label="Email">
        <Input leadingIcon={<svg data-testid="leading-icon" />} />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Email' })).toBeVisible();
    expect(
      screen.getByTestId('leading-icon').closest('[aria-hidden="true"]'),
    ).not.toBeNull();
  });

  it('associates form hints and validation errors with the control', () => {
    render(
      <FormField
        id="company"
        label="Company"
        hint="Use the registered name."
        error="Required."
      >
        <Input />
      </FormField>,
    );

    const control = screen.getByRole('textbox', { name: 'Company' });
    expect(control).toHaveAttribute('aria-invalid', 'true');
    expect(control).toHaveAttribute(
      'aria-describedby',
      'company-hint company-error',
    );
    expect(screen.getByText('Required.').id).toBe('company-error');
  });

  it('prevents interaction while a button is loading', () => {
    render(<Button loading>Save</Button>);

    expect(screen.getByRole('button', { name: 'Loading' })).toBeDisabled();
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });

  it('changes pages and disables navigation at the limits', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination currentPage={1} totalPages={2} onPageChange={onPageChange} />,
    );

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('traps modal focus, closes on Escape, and restores focus', () => {
    function ModalHarness() {
      const [open, setOpen] = useState(false);

      return (
        <>
          <button onClick={() => setOpen(true)} type="button">
            Open dialog
          </button>
          <Modal
            open={open}
            onClose={() => setOpen(false)}
            title="Dialog title"
          >
            <button type="button">Dialog action</button>
          </Modal>
        </>
      );
    }

    render(<ModalHarness />);
    const trigger = screen.getByRole('button', { name: 'Open dialog' });
    trigger.focus();
    fireEvent.click(trigger);

    expect(screen.getByRole('dialog', { name: 'Dialog title' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(screen.getByRole('button', { name: 'Dialog action' })).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('has no axe violations on the component showcase', async () => {
    const { container } = render(<ComponentShowcase />);
    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });

    expect(results.violations).toEqual([]);
  });
});
