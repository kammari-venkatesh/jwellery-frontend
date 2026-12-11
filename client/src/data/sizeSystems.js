/** Size systems shared by the product page and the size-guide content (no catalogue data). */

/**
 * Size systems. `chart` stays null until the owner approves verified measurements: the size guide
 * then shows its honest preview state (instructions only, no invented conversions).
 */
export const SIZE_SYSTEMS = Object.freeze({
  'ring-in': {
    id: 'ring-in',
    label: 'Ring size',
    systemName: 'Indian ring sizes',
    unit: null,
    chart: null,
  },
  'necklace-cm': {
    id: 'necklace-cm',
    label: 'Length',
    systemName: 'Chain length in centimetres',
    unit: 'cm',
    chart: null,
  },
  'bracelet-cm': {
    id: 'bracelet-cm',
    label: 'Length',
    systemName: 'Bracelet length in centimetres',
    unit: 'cm',
    chart: null,
  },
  'bangle-letter': {
    id: 'bangle-letter',
    label: 'Bangle size',
    systemName: 'Bangle sizes (S, M, L)',
    unit: null,
    chart: null,
  },
  hoop: {
    id: 'hoop',
    label: 'Hoop size',
    systemName: 'Hoop sizes (Small, Medium)',
    unit: null,
    chart: null,
  },
});
