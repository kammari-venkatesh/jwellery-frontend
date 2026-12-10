/**
 * Stack of open modal layers. Only the topmost layer responds to Escape, and every sibling
 * of the topmost layer's portal under <body> is made `inert` (unfocusable, hidden from
 * assistive technology). Closing a layer restores the previous layer's state.
 */
const stack = [];

function applyInert() {
  const top = stack[stack.length - 1];
  for (const child of document.body.children) {
    if (child.tagName === 'SCRIPT') continue;
    const shouldBeInert = Boolean(top) && child !== top.node;
    if (shouldBeInert) {
      if (!child.hasAttribute('inert')) {
        child.setAttribute('inert', '');
        child.dataset.layerInert = 'true';
      }
    } else if (child.dataset.layerInert === 'true') {
      child.removeAttribute('inert');
      delete child.dataset.layerInert;
    }
  }
}

export function pushLayer(layer) {
  stack.push(layer);
  applyInert();
}

export function removeLayer(layer) {
  const index = stack.indexOf(layer);
  if (index !== -1) stack.splice(index, 1);
  applyInert();
}

export function isTopLayer(layer) {
  return stack[stack.length - 1] === layer;
}
