import { OverlayLayer } from './Modal.jsx';

/** Side (end/start) or bottom sheet. Same accessibility contract as Modal. */
export default function Drawer({ side = 'end', ...props }) {
  return <OverlayLayer placement={side} {...props} />;
}
