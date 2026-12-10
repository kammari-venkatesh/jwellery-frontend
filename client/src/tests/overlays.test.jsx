import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Accordion, AccordionItem, Dialog, Drawer, Modal, Tooltip } from '../components/overlays';
import { Button } from '../components/ui';

function ModalHarness({ withNested = false }) {
  const [open, setOpen] = useState(false);
  const [nested, setNested] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open size guide</Button>
      <a href="#behind">Behind link</a>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Size guide"
        description="Find your size"
        footer={
          withNested ? <Button onClick={() => setNested(true)}>Open nested</Button> : undefined
        }
      >
        <input aria-label="Circumference" />
      </Modal>
      {withNested && (
        <Dialog
          open={nested}
          onCancel={() => setNested(false)}
          onConfirm={() => setNested(false)}
          title="Nested"
        />
      )}
    </>
  );
}

describe('Modal', () => {
  it('is a labelled modal dialog that traps focus and restores it on Escape', async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);
    const trigger = screen.getByRole('button', { name: 'Open size guide' });
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog', { name: 'Size guide' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('Find your size');

    // Focus starts on the first focusable element (the close button) and cycles inside.
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.tab();
    expect(screen.getByLabelText('Circumference')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByLabelText('Circumference')).toHaveFocus();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('makes the page behind inert and locks scroll while open', async () => {
    const user = userEvent.setup();
    const { container } = render(<ModalHarness />);
    await user.click(screen.getByRole('button', { name: 'Open size guide' }));
    await screen.findByRole('dialog');
    expect(container).toHaveAttribute('inert');
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(container).not.toHaveAttribute('inert');
    expect(document.body.style.overflow).toBe('');
  });

  it('closes on backdrop click', async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);
    await user.click(screen.getByRole('button', { name: 'Open size guide' }));
    await screen.findByRole('dialog');
    await user.click(screen.getByTestId('backdrop'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('Escape closes only the topmost layer and focus returns inside the first', async () => {
    const user = userEvent.setup();
    render(<ModalHarness withNested />);
    await user.click(screen.getByRole('button', { name: 'Open size guide' }));
    await screen.findByRole('dialog', { name: 'Size guide' });
    await user.click(screen.getByRole('button', { name: 'Open nested' }));
    await screen.findByRole('alertdialog', { name: 'Nested' });

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(screen.getByRole('dialog', { name: 'Size guide' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open nested' })).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');
  });
});

describe('Dialog', () => {
  it('is an alertdialog that focuses Cancel first and ignores the backdrop', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(
      <Dialog
        open
        onCancel={onCancel}
        onConfirm={() => {}}
        title="Remove item?"
        confirmLabel="Remove"
        destructive
      />,
    );
    const dialog = await screen.findByRole('alertdialog', { name: 'Remove item?' });
    expect(dialog).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus());
    await user.click(screen.getByTestId('backdrop'));
    expect(onCancel).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe('Drawer', () => {
  it('renders as a modal dialog on the chosen side', async () => {
    render(
      <Drawer open side="end" onClose={() => {}} title="Your bag">
        Items
      </Drawer>,
    );
    const dialog = await screen.findByRole('dialog', { name: 'Your bag' });
    expect(dialog.parentElement).toHaveAttribute('data-placement', 'end');
  });
});

describe('Accordion', () => {
  it('toggles aria-expanded and makes collapsed panels inert', async () => {
    const user = userEvent.setup();
    render(
      <Accordion>
        <AccordionItem title="Care">
          <a href="#care">Care guide</a>
        </AccordionItem>
      </Accordion>,
    );
    const trigger = screen.getByRole('button', { name: 'Care' });
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('inert');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveAttribute('inert');
  });
});

describe('Tooltip', () => {
  it('appears on focus, describes the trigger and hides on Escape', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Indian ring sizes">
        <button type="button">Sizes</button>
      </Tooltip>,
    );
    await user.tab();
    const trigger = screen.getByRole('button', { name: 'Sizes' });
    expect(trigger).toHaveFocus();
    expect(screen.getByRole('tooltip')).toBeVisible();
    expect(trigger).toHaveAccessibleDescription('Indian ring sizes');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
