import { Link } from 'react-router';

import { SIZE_GUIDE_INSTRUCTIONS as INSTRUCTIONS } from '../../data/sizeGuides.js';
import { Modal } from '../overlays';

import styles from './product.module.css';

// How-to-measure steps are shared with the /size-guide page (Phase 13).
export default function SizeGuide({ open, onClose, sizeSystem, productName }) {
  const steps = INSTRUCTIONS[sizeSystem.id] ?? [];
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Size guide"
      description={`${sizeSystem.systemName}${productName ? ` · ${productName}` : ''}`}
      width="38rem"
      testId="size-guide"
    >
      <div className={styles.guide}>
        <h3 className={styles.guideHeading}>How to measure</h3>
        <ol className={styles.guideSteps}>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {sizeSystem.unit && (
          <p className={styles.guideText}>
            Units:{' '}
            <strong>{sizeSystem.unit === 'cm' ? 'centimetres (cm)' : sizeSystem.unit}</strong>
          </p>
        )}
        {sizeSystem.chart ? (
          <table className={styles.guideTable}>
            <caption>{sizeSystem.systemName}</caption>
            <thead>
              <tr>
                {sizeSystem.chart.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sizeSystem.chart.rows.map((row) => (
                <tr key={row.join('|')}>
                  {row.map((cell, index) =>
                    index === 0 ? (
                      <th key={cell} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={`${cell}-${index}`}>{cell}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.guidePreview} data-testid="size-guide-preview">
            <h3 className={styles.guideHeading}>Measurement chart in preparation</h3>
            <p className={styles.guideText}>
              Our verified size chart for {sizeSystem.systemName.toLowerCase()} has not been
              published yet, so no measurements or conversions to other sizing systems are shown
              here. If you are unsure, our Personal Assistance page will carry sizing help.
            </p>
            <Link className={styles.inlineLink} to="/assistance">
              Personal Assistance
            </Link>
          </div>
        )}
      </div>
    </Modal>
  );
}
