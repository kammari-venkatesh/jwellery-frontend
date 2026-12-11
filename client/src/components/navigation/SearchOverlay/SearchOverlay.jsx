import { useId, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import { searchSuggestions } from '../../../config/navigation.js';
import { isLiveCatalogue } from '../../../services/catalogue/source.js';
import { formatPrice } from '../../../utils/formatPrice.js';
import { OverlayLayer } from '../../overlays/Modal.jsx';
import Icon from '../../ui/Icon.jsx';

import { highlight, popularCategories } from './searchCatalogue.js';
import styles from './SearchOverlay.module.css';
import { useOverlaySearch } from './useOverlaySearch.js';

function Highlighted({ text, query }) {
  return highlight(text, query).map((part, index) =>
    part.match ? (
      <mark key={index} className={styles.mark}>
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}

function ProductRow({ product, query, onNavigate }) {
  return (
    <li>
      <Link to={product.to} className={styles.product} onClick={onNavigate} data-result="">
        {product.image ? (
          <img src={product.image} alt="" width="800" height="1000" className={styles.thumb} />
        ) : (
          <span className={styles.thumb} aria-hidden="true" />
        )}
        <span className={styles.productText}>
          <span className={styles.productName}>
            <Highlighted text={product.name} query={query} />
          </span>
          <span className={styles.meta}>
            <Highlighted
              text={[product.category, product.material].filter(Boolean).join(' · ')}
              query={query}
            />
          </span>
          <span className={styles.price}>
            {product.available
              ? `${product.from ? 'From ' : ''}${formatPrice(product.price)}`
              : 'Currently unavailable'}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** Moves focus between the input and result links with the arrow keys. */
function useArrowNavigation(containerRef, inputRef) {
  return (event) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const links = [...(containerRef.current?.querySelectorAll('[data-result]') ?? [])];
    if (links.length === 0) return;
    const index = links.indexOf(document.activeElement);
    const onInput = document.activeElement === inputRef.current;
    if (onInput && (event.key === 'Home' || event.key === 'End')) return; // caret keys
    event.preventDefault();
    if (event.key === 'Home') links[0].focus();
    else if (event.key === 'End') links.at(-1).focus();
    else if (event.key === 'ArrowDown') links[Math.min(index + 1, links.length - 1)].focus();
    else if (index <= 0) inputRef.current?.focus();
    else links[index - 1].focus();
  };
}

/**
 * Search overlay (top sheet) over local mock data. Focus moves to the input on open, Escape
 * and the close button dismiss it, focus returns to the trigger, and the page scroll is
 * locked (all from OverlayLayer). Results update as you type; arrow keys move through them.
 */
export default function SearchOverlay({ open, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const contentRef = useRef(null);
  const inputId = useId();
  const statusId = useId();
  const search = useOverlaySearch(query, open);
  const { results, suggested } = search;
  const trimmed = query.trim();
  const onArrows = useArrowNavigation(contentRef, inputRef);

  const close = () => {
    onClose();
    setQuery('');
  };

  const buildSearchPath = (q) => `/search?${new URLSearchParams({ q }).toString()}`;

  const goToSearchResults = (term) => {
    const q = (term ?? trimmed).trim();
    if (!q) return;
    close();
    navigate(buildSearchPath(q));
  };

  let status = '';
  if (trimmed && search.status === 'loading') status = 'Searching…';
  else if (trimmed && search.status === 'error') status = 'Search is unavailable right now.';
  else if (trimmed) {
    status =
      results.total === 0
        ? `No results for “${trimmed}”`
        : `${results.total} ${results.total === 1 ? 'result' : 'results'} for “${trimmed}”`;
  }

  return (
    <OverlayLayer
      open={open}
      onClose={close}
      placement="top"
      title="Search"
      className={styles.panel}
      initialFocusRef={inputRef}
      testId="search-overlay"
    >
      <div ref={contentRef} className={styles.content} onKeyDown={onArrows}>
        <form
          role="search"
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            if (trimmed) {
              goToSearchResults(trimmed);
            } else {
              contentRef.current?.querySelector('[data-result]')?.focus();
            }
          }}
        >
          <label htmlFor={inputId} className="visually-hidden">
            Search jewellery and collections
          </label>
          <Icon icon={Search} size={22} className={styles.fieldIcon} />
          <input
            ref={inputRef}
            id={inputId}
            className={styles.input}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rings, earrings, collections…"
            autoComplete="off"
            spellCheck="false"
            enterKeyHint="search"
            aria-describedby={statusId}
          />
          {query && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              <Icon icon={X} size={16} />
              <span>Clear</span>
            </button>
          )}
        </form>
        <p id={statusId} className="visually-hidden" aria-live="polite" aria-atomic="true">
          {status}
        </p>

        {!trimmed && (
          <div className={styles.idle} data-testid="search-idle">
            <section aria-labelledby={`${statusId}-s`}>
              <h3 id={`${statusId}-s`} className={styles.sectionHeading}>
                Suggested searches
              </h3>
              <ul className={styles.suggestions}>
                {searchSuggestions.map((suggestion) => (
                  <li key={suggestion}>
                    <button
                      type="button"
                      className={styles.suggestion}
                      onClick={() => {
                        setQuery(suggestion);
                        inputRef.current?.focus();
                      }}
                    >
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby={`${statusId}-c`}>
              <h3 id={`${statusId}-c`} className={styles.sectionHeading}>
                Popular categories
              </h3>
              <ul className={styles.categoryLinks}>
                {popularCategories.map((category) => (
                  <li key={category.id}>
                    <Link to={category.to} className={styles.categoryLink} onClick={close}>
                      {category.label}
                      <Icon icon={ArrowRight} size={14} className={styles.arrow} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            {suggested.length > 0 && (
              <section aria-labelledby={`${statusId}-p`} className={styles.discover}>
                <h3 id={`${statusId}-p`} className={styles.sectionHeading}>
                  Pieces to discover
                </h3>
                <ul className={styles.productGrid}>
                  {suggested.map((product) => (
                    <ProductRow key={product.id} product={product} query="" onNavigate={close} />
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {trimmed && search.status === 'loading' && (
          <p className={styles.emptyText} data-testid="search-loading" aria-hidden="true">
            Searching…
          </p>
        )}

        {trimmed && search.status === 'error' && (
          <div className={styles.empty} data-testid="search-error">
            <p className={styles.emptyTitle}>Search is unavailable right now.</p>
            <p className={styles.emptyActions}>
              <button type="button" className={styles.categoryLink} onClick={search.retry}>
                <span>Try again</span>
              </button>
            </p>
          </div>
        )}

        {trimmed && search.status === 'success' && results.total > 0 && (
          <div className={styles.results} data-testid="search-results">
            {results.products.length > 0 && (
              <section aria-labelledby={`${statusId}-rp`}>
                <h3 id={`${statusId}-rp`} className={styles.sectionHeading}>
                  Pieces
                </h3>
                <ul className={styles.productList}>
                  {results.products.map((product) => (
                    <ProductRow
                      key={product.id}
                      product={product}
                      query={trimmed}
                      onNavigate={close}
                    />
                  ))}
                </ul>
                <Link
                  to={buildSearchPath(trimmed)}
                  className={styles.viewAllLink}
                  onClick={close}
                  data-result=""
                >
                  <span>View all {results.totalProducts} matching pieces</span>
                  <Icon icon={ArrowRight} size={14} className={styles.arrow} />
                </Link>
              </section>
            )}
            {results.links.length > 0 && (
              <section aria-labelledby={`${statusId}-rl`}>
                <h3 id={`${statusId}-rl`} className={styles.sectionHeading}>
                  Categories and collections
                </h3>
                <ul className={styles.categoryLinks}>
                  {results.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className={styles.categoryLink}
                        onClick={close}
                        data-result=""
                      >
                        <span>
                          <Highlighted text={link.label} query={trimmed} />
                        </span>
                        <Icon icon={ArrowRight} size={14} className={styles.arrow} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {trimmed && search.status === 'success' && results.total === 0 && (
          <div className={styles.empty} data-testid="search-empty">
            <p className={styles.emptyTitle}>Nothing matches “{trimmed}”</p>
            <p className={styles.emptyActions}>
              <Link to={buildSearchPath(trimmed)} className={styles.categoryLink} onClick={close}>
                <span>Open search page</span>
                <Icon icon={ArrowRight} size={14} className={styles.arrow} />
              </Link>
            </p>
            <p className={styles.emptyText}>
              Try a broader word such as “rings” or “gold”, or explore a category below.
            </p>
            <ul className={styles.inlineLinks}>
              {popularCategories.map((category) => (
                <li key={category.id}>
                  <Link to={category.to} className={styles.categoryLink} onClick={close}>
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!isLiveCatalogue && (
          <p className={styles.note}>
            Showing illustrative sample pieces for preview. These are not live products or stock.
          </p>
        )}
      </div>
    </OverlayLayer>
  );
}
