import { useEffect } from 'react';

import Badge from '../../components/ui/Badge.jsx';
import NoticeBanner from '../../components/ui/NoticeBanner.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { adminBrand, adminPageTitle } from '../../config/brand.js';
import ui from '../../styles/adminUi.module.css';

const UNDECIDED_POLICY_ROWS = [
  { area: 'Payment Provider', status: 'Undecided', note: 'Deferred to Phase 17 integration' },
  {
    area: 'Shipping Charges & Serviceability',
    status: 'Undecided',
    note: 'PIN policy open for owner review',
  },
  {
    area: 'Cash on Delivery (COD)',
    status: 'Undecided',
    note: 'Eligibility and limits unconfirmed',
  },
  {
    area: 'Tax Rates & GST Treatment',
    status: 'Undecided',
    note: 'Inclusive vs exclusive tax rules open',
  },
  {
    area: 'Email Verification Provider',
    status: 'Undecided',
    note: 'Required before consumer onboarding',
  },
];

export default function SettingsPage() {
  useEffect(() => {
    document.title = adminPageTitle('Settings');
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Approved House Configuration"
        title="Settings"
        description="Displays verified brand, market, and currency defaults. Unimplemented settings do not expose interactive save controls."
      />

      <NoticeBanner tone="info">
        Settings are strictly read-only until configuration persistence and policy decisions are
        approved.
      </NoticeBanner>

      <div className={ui.split2}>
        <section className={ui.panel} aria-labelledby="approved-settings-heading">
          <div className={ui.panelHead}>
            <h2 id="approved-settings-heading" className={ui.panelTitle}>
              Approved Storefront Configuration
            </h2>
            <Badge tone="success">Confirmed</Badge>
          </div>
          <div
            className={ui.tableWrap}
            tabIndex={0}
            role="region"
            aria-label="Approved storefront configuration table"
          >
            <table className={ui.table}>
              <tbody>
                <tr>
                  <th scope="row">Brand Identity</th>
                  <td>
                    {adminBrand.wordmark} — {adminBrand.descriptor}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Primary Market</th>
                  <td>{adminBrand.approvedMarket}</td>
                </tr>
                <tr>
                  <th scope="row">Currency &amp; Storage</th>
                  <td>{adminBrand.approvedCurrency} (integer paise precision)</td>
                </tr>
                <tr>
                  <th scope="row">Guest Checkout</th>
                  <td>
                    <Badge tone="success">
                      {adminBrand.guestCheckoutEnabled ? 'Enabled (Owner Approved)' : 'Disabled'}
                    </Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className={ui.panel} aria-labelledby="deferred-settings-heading">
          <div className={ui.panelHead}>
            <h2 id="deferred-settings-heading" className={ui.panelTitle}>
              Deferred Operational Policies
            </h2>
            <Badge tone="warning">Pending Decisions</Badge>
          </div>
          <div
            className={ui.tableWrap}
            tabIndex={0}
            role="region"
            aria-label="Deferred operational policies table"
          >
            <table className={ui.table}>
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col">State</th>
                  <th scope="col">Notes</th>
                </tr>
              </thead>
              <tbody>
                {UNDECIDED_POLICY_ROWS.map((row) => (
                  <tr key={row.area}>
                    <td>
                      <strong>{row.area}</strong>
                    </td>
                    <td>
                      <Badge tone="neutral">{row.status}</Badge>
                    </td>
                    <td className={ui.subtext}>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
