import { useState } from 'react';
import { Info, Search } from 'lucide-react';

import { ProductCardSkeleton } from '../../../components/commerce';
import InlineLoader from '../../../components/feedback/InlineLoader';
import {
  Alert,
  EmptyState,
  ErrorState,
  Skeleton,
  StatusIndicator,
} from '../../../components/feedback/States';
import { useToast } from '../../../components/feedback/Toast';
import { FormField, TextInput } from '../../../components/forms';
import { Grid, Stack } from '../../../components/layout';
import {
  Accordion,
  AccordionItem,
  Dialog,
  Drawer,
  Modal,
  Popover,
  Tooltip,
} from '../../../components/overlays';
import { Button, IconButton } from '../../../components/ui';
import { Demo, DsSection, Row } from '../ds.jsx';

export function Overlays() {
  const [modal, setModal] = useState(false);
  const [nested, setNested] = useState(false);
  const [drawer, setDrawer] = useState(null);
  const [dialog, setDialog] = useState(false);
  const [removed, setRemoved] = useState(false);

  return (
    <DsSection
      id="overlays"
      number={17}
      title="Overlays"
      intro="Modal, Drawer and Dialog share one accessible layer. Accordion, Tooltip and Popover are non-modal."
      usage={[
        'Modal: focused tasks (quick view, size guide). Drawer: bag, filters, mobile navigation. Dialog: confirmations.',
        'Keep overlays short; never stack more than two.',
        'Tooltips hold supplementary hints only, never essential information or interactive content.',
      ]}
      a11y={[
        'Focus moves into the overlay, is trapped while open and returns to the trigger on close.',
        'Escape closes the topmost layer; the page behind is inert and does not scroll.',
        'Dialog uses role="alertdialog", ignores backdrop clicks and focuses Cancel first.',
        'Accordion: button with aria-expanded inside a heading; collapsed content is inert.',
      ]}
    >
      <Demo label="Modal layers">
        <Row>
          <Button onClick={() => setModal(true)}>Open modal</Button>
          <Button variant="secondary" onClick={() => setDrawer('end')}>
            Open drawer
          </Button>
          <Button variant="secondary" onClick={() => setDrawer('bottom')}>
            Open bottom sheet
          </Button>
          <Button variant="destructive" onClick={() => setDialog(true)} disabled={removed}>
            {removed ? 'Item removed' : 'Remove item'}
          </Button>
          {removed && (
            <Button variant="text" onClick={() => setRemoved(false)}>
              Reset
            </Button>
          )}
        </Row>
      </Demo>
      <Grid columns={{ base: 1, md: 2 }}>
        <Demo label="Tooltip (hover or focus)">
          <Row>
            <Tooltip content="Ring sizes follow the Indian standard.">
              <IconButton icon={Info} label="About ring sizes" variant="outline" />
            </Tooltip>
            <Tooltip content="Search the collection" side="bottom">
              <IconButton icon={Search} label="Search" variant="outline" />
            </Tooltip>
          </Row>
        </Demo>
        <Demo label="Popover">
          <Popover trigger="Delivery estimate" title="Delivery estimate">
            <Stack gap={3}>
              <p style={{ margin: 0 }}>
                Ready to ship pieces arrive in 3–5 working days, fully insured.
              </p>
              <Button variant="text" size="sm">
                Delivery information
              </Button>
            </Stack>
          </Popover>
        </Demo>
      </Grid>
      <Demo label="Accordion">
        <Accordion>
          <AccordionItem title="Materials and care" defaultOpen>
            Store each piece separately in its pouch. Clean gently with a soft, dry cloth.
          </AccordionItem>
          <AccordionItem title="Delivery and returns">
            Complimentary insured delivery across India. Returns accepted within 15 days.
          </AccordionItem>
          <AccordionItem title="Lifetime service">
            Every piece includes complimentary cleaning and inspection at our atelier.
          </AccordionItem>
        </Accordion>
      </Demo>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Size guide"
        description="Find your ring size in two minutes."
        testId="demo-modal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setNested(true)}>
              Open nested dialog
            </Button>
            <Button onClick={() => setModal(false)}>Done</Button>
          </>
        }
      >
        <Stack gap={4}>
          <p style={{ margin: 0 }}>
            Wrap a strip of paper around the base of your finger and mark where it overlaps.
          </p>
          <FormField
            label="Circumference (mm)"
            helper="Measured at the end of the day, when fingers are largest."
          >
            <TextInput inputMode="decimal" />
          </FormField>
        </Stack>
      </Modal>
      <Dialog
        open={nested}
        onCancel={() => setNested(false)}
        onConfirm={() => setNested(false)}
        title="Nested dialog"
        description="Escape closes only this layer; focus then returns inside the size guide."
        confirmLabel="Got it"
      />
      <Drawer
        open={drawer !== null}
        side={drawer ?? 'end'}
        onClose={() => setDrawer(null)}
        title={drawer === 'bottom' ? 'Filters' : 'Your bag'}
        testId="demo-drawer"
        footer={
          <Button fullWidth onClick={() => setDrawer(null)}>
            {drawer === 'bottom' ? 'Show results' : 'Continue'}
          </Button>
        }
      >
        <p style={{ margin: 0 }} className="text-secondary">
          Drawer content scrolls independently; the page behind stays fixed.
        </p>
      </Drawer>
      <Dialog
        open={dialog}
        onCancel={() => setDialog(false)}
        onConfirm={() => {
          setDialog(false);
          setRemoved(true);
        }}
        title="Remove this item?"
        description="The Aurelia Solitaire Ring will be removed from your bag."
        confirmLabel="Remove"
        destructive
      />
    </DsSection>
  );
}

export function LoadingStates() {
  return (
    <DsSection
      id="loading"
      number={18}
      title="Loading states"
      intro="Skeletons hold layout while content loads; the inline loader marks short, in-place waits."
      usage={[
        'Skeletons mirror the final layout (same ratio and line count) to prevent shifts.',
        'Use the inline loader inside buttons or beside a short status, not as a full-page spinner.',
      ]}
      a11y={[
        'Skeletons are aria-hidden; the region announces loading via status text or aria-busy.',
        'Under reduced motion the shimmer and spinner stop; text conveys the state.',
      ]}
    >
      <Grid columns={{ base: 2, md: 4 }}>
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <div style={{ display: 'grid', gap: 'var(--space-2)', alignContent: 'start' }}>
          <Skeleton shape="text" width="40%" />
          <Skeleton shape="text" width="90%" />
          <Skeleton shape="text" width="75%" />
          <Skeleton shape="circle" width="3rem" height="3rem" />
        </div>
        <Stack gap={4}>
          <InlineLoader label="Loading products" showLabel />
          <InlineLoader label="Checking availability" />
        </Stack>
      </Grid>
    </DsSection>
  );
}

export function EmptyStates() {
  return (
    <DsSection
      id="empty"
      number={19}
      title="Empty and error states"
      intro="Calm, specific messages with a clear next step."
      usage={[
        'Say what happened and what to do next; offer one primary action.',
        'Never blame the customer.',
      ]}
      a11y={['Error states use role="alert"; headings keep the outline navigable.']}
    >
      <Grid columns={{ base: 1, md: 2 }}>
        <Demo tone="white" label="EmptyState">
          <EmptyState
            title="Your wishlist is empty"
            actions={<Button variant="secondary">Discover new arrivals</Button>}
            headingLevel="h3"
          >
            Save pieces you love and find them here on any device.
          </EmptyState>
        </Demo>
        <Demo tone="white" label="ErrorState">
          <ErrorState
            title="We couldn't load this collection"
            actions={<Button variant="secondary">Try again</Button>}
            headingLevel="h3"
          >
            Check your connection and try again. Your bag is safe.
          </ErrorState>
        </Demo>
      </Grid>
    </DsSection>
  );
}

export function FeedbackStates() {
  const toast = useToast();
  return (
    <DsSection
      id="feedback"
      number={20}
      title="Feedback states"
      intro="Alerts for persistent inline messages; toasts for brief confirmations; status indicators for compact state."
      usage={[
        'Toasts confirm completed actions (“Added to bag”) and auto-dismiss after 6s; never put required actions in them.',
        'Alerts stay until resolved or dismissed.',
      ]}
      a11y={[
        'Toasts render into permanent polite/assertive live regions so they are reliably announced.',
        'Auto-dismiss pauses on hover and focus; each toast has a dismiss button.',
        'Semantic colour is always paired with an icon and a text title.',
      ]}
    >
      <Stack gap={3}>
        <Alert tone="info" title="Complimentary engraving">
          Add up to 20 characters at no extra cost.
        </Alert>
        <Alert tone="success" title="Address saved" />
        <Alert tone="warning" title="Only 1 left in this size">
          Made-to-order sizes take 3–4 weeks.
        </Alert>
        <Alert tone="error" title="Payment could not be completed" onDismiss={() => {}}>
          No amount was charged. Please try another method.
        </Alert>
      </Stack>
      <Demo label="Toasts (live region)">
        <Row>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast.show('Added to your bag.', { tone: 'success' })}
          >
            Success toast
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast.show('Saved to your wishlist.', { tone: 'info' })}
          >
            Info toast
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast.show("We couldn't update your bag. Try again.", { tone: 'error' })}
          >
            Error toast
          </Button>
        </Row>
      </Demo>
      <Demo label="StatusIndicator">
        <Row>
          <StatusIndicator tone="success">In stock</StatusIndicator>
          <StatusIndicator tone="warning">Low stock</StatusIndicator>
          <StatusIndicator tone="error">Out of stock</StatusIndicator>
          <StatusIndicator tone="info">Made to order</StatusIndicator>
          <StatusIndicator>Pending</StatusIndicator>
        </Row>
      </Demo>
    </DsSection>
  );
}
