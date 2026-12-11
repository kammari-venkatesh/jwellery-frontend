import { useCallback, useEffect, useState } from 'react';

import Badge from '../../components/ui/Badge.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import NoticeBanner from '../../components/ui/NoticeBanner.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateBlocks.jsx';
import { adminPageTitle } from '../../config/brand.js';
import { useAsyncResource } from '../../hooks/useAsyncResource.js';
import { useCatalogueAdapter } from '../../hooks/useCatalogueAdapter.js';
import ui from '../../styles/adminUi.module.css';
import { isSafeRenderableImageUrl } from '../../utils/formatters.js';

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '—';
  return `${Math.round(bytes / 1024)} KB`;
}

export default function MediaLibraryPage() {
  const adapter = useCatalogueAdapter();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [provenance, setProvenance] = useState('');
  const [notice, setNotice] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);

  useEffect(() => {
    document.title = adminPageTitle('Media Library');
  }, []);

  const fetchMedia = useCallback(
    (signal) => adapter.listMedia({ q, role, provenance }, { signal }),
    [adapter, q, role, provenance],
  );
  const { data: items, loading, error, reload: loadMedia } = useAsyncResource(fetchMedia, []);

  const handleSetPrimary = async (asset) => {
    try {
      const res = await adapter.setPrimaryMedia(adapter.isPreview ? asset.id : asset);
      setNotice({
        tone: res.isPreviewMutation ? 'warning' : 'success',
        text: res.isPreviewMutation
          ? `Preview Action: Marked "${asset.filename}" as primary preview selection for ${asset.productName}.`
          : 'Primary image updated.',
      });
      loadMedia();
    } catch (err) {
      setNotice({ tone: 'error', text: err?.message || 'Unable to update primary image.' });
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="CatalogueFields Image Manifest"
        title="Media Library"
        description="Isolated manifest preview workspace tracking image dimensions, quality thresholds, alternative text, and conceptual vs verified status."
      />

      <NoticeBanner tone="info">
        Cloud uploads (Cloudinary) are not integrated in Phase 18A, and staged campaign photography
        is referenced only as manifest metadata rather than copied into live storefront assets.
      </NoticeBanner>

      {notice ? (
        <NoticeBanner tone={notice.tone} onDismiss={() => setNotice(null)}>
          {notice.text}
        </NoticeBanner>
      ) : null}

      <section className={ui.panel}>
        <div className={ui.panelHead}>
          <div className={ui.filterBar}>
            <input
              type="search"
              className={ui.input}
              aria-label="Search media assets"
              placeholder="Search product, filename, alt text…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <select
              className={ui.select}
              aria-label="Filter by image role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="primary">primary</option>
              <option value="alternate">alternate</option>
              <option value="detail">detail</option>
              <option value="scale">scale</option>
            </select>
            <select
              className={ui.select}
              aria-label="Filter by provenance"
              value={provenance}
              onChange={(e) => setProvenance(e.target.value)}
            >
              <option value="">All Provenance</option>
              <option value="conceptual">Conceptual Representation</option>
              <option value="unverified_seed">Unverified Seed Asset</option>
            </select>
          </div>
          <span className={ui.subtext}>{items.length} asset entries</span>
        </div>

        {loading ? <LoadingState label="Loading media manifest…" /> : null}
        {!loading && error ? <ErrorState message={error} onRetry={loadMedia} /> : null}
        {!loading && !error && items.length === 0 ? (
          <EmptyState title="No media entries match filters" />
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <div
            className={ui.panelBody}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
              gap: '0.85rem',
            }}
          >
            {items.map((item) => (
              <article
                key={item.id}
                style={{
                  border: '1px solid var(--color-border-subtle)',
                  borderRadius: '2px',
                  backgroundColor: 'var(--color-white)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    aspectRatio: '3 / 4',
                    backgroundColor: 'var(--color-sand)',
                    display: 'grid',
                    placeItems: 'center',
                    padding: item.url ? 0 : '1rem',
                    overflow: 'hidden',
                    textAlign: 'center',
                  }}
                >
                  {isSafeRenderableImageUrl(item.url) ? (
                    <img
                      src={item.url}
                      alt={item.alt}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: '0.875rem',
                          color: 'var(--color-champagne-text)',
                        }}
                      >
                        {item.dimensions}
                      </div>
                      <div className={ui.subtext}>{item.filename}</div>
                    </div>
                  )}
                </div>
                <div
                  style={{
                    padding: '0.75rem',
                    display: 'grid',
                    gap: '0.35rem',
                    fontSize: '0.78rem',
                  }}
                >
                  <strong>{item.productName}</strong>
                  <div className={ui.subtext}>
                    {item.dimensions ? `${item.dimensions} · ` : ''}
                    {item.fileSizeBytes ? `${formatBytes(item.fileSizeBytes)} · ` : ''}
                    role: {item.role}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                    {item.qualityStatus === 'zoom_ready' ? (
                      <Badge tone="success">Desktop Zoom Ready</Badge>
                    ) : item.qualityStatus === 'external_origin' ? (
                      <Badge tone="info">HTTPS Ref</Badge>
                    ) : (
                      <Badge tone="warning">Mobile Only (&lt; 2000px)</Badge>
                    )}
                    <Badge tone={item.provenance === 'conceptual' ? 'info' : 'neutral'}>
                      {item.provenance === 'conceptual'
                        ? 'Conceptual Only'
                        : item.provenance === 'external_ref'
                          ? 'Catalogue Media Ref'
                          : 'Unverified Seed'}
                    </Badge>
                    {item.isPrimaryForProduct ? <Badge tone="success">Primary</Badge> : null}
                  </div>
                  <p className={ui.subtext}>Alt: {item.alt}</p>
                  <div className={ui.rowActions} style={{ marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      className={`${ui.btnSecondary} ${ui.btnSm}`}
                      onClick={() => setSelectedAsset(item)}
                    >
                      Inspect
                    </button>
                    {!item.isPrimaryForProduct ? (
                      <button
                        type="button"
                        className={`${ui.btnSecondary} ${ui.btnSm}`}
                        onClick={() => handleSetPrimary(item)}
                      >
                        Set Primary
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>

      <Modal
        open={Boolean(selectedAsset)}
        title={selectedAsset ? `Media Record: ${selectedAsset.productName}` : ''}
        onClose={() => setSelectedAsset(null)}
      >
        {selectedAsset ? (
          <div style={{ display: 'grid', gap: '0.5rem', fontSize: '0.8125rem' }}>
            <div>
              <strong>Filename:</strong> <code>{selectedAsset.filename}</code>
            </div>
            {selectedAsset.url ? (
              <div>
                <strong>URL:</strong> <code>{selectedAsset.url}</code>
              </div>
            ) : null}
            <div>
              <strong>Dimensions:</strong> {selectedAsset.dimensions || 'External origin'}
            </div>
            <div>
              <strong>Size:</strong> {formatBytes(selectedAsset.fileSizeBytes)}
            </div>
            <div>
              <strong>Alt Text:</strong> {selectedAsset.alt}
            </div>
            {selectedAsset.notes ? (
              <div>
                <strong>Notes:</strong> {selectedAsset.notes}
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </>
  );
}
