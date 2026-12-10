import { useCallback, useId, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';

import { TextInput } from '../../forms';
import { Container } from '../../layout';
import Button from '../../ui/Button.jsx';
import CatalogueBreadcrumbs from '../CatalogueBreadcrumbs/CatalogueBreadcrumbs.jsx';

import styles from '../catalogue.module.css';

function InlineSearchForm({ initialQuery, onSearchSubmit }) {
  const [draftQuery, setDraftQuery] = useState(initialQuery ?? '');
  const searchInputId = useId();

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault();
      onSearchSubmit?.(draftQuery.trim());
    },
    [draftQuery, onSearchSubmit],
  );

  return (
    <form role="search" className={styles.searchInlineForm} onSubmit={handleSubmit}>
      <label htmlFor={searchInputId} className="visually-hidden">
        Search catalogue pieces
      </label>
      <div className={styles.searchInputWrap}>
        <TextInput
          id={searchInputId}
          type="search"
          startIcon={Search}
          placeholder="Rings, diamonds, rose gold…"
          value={draftQuery}
          onChange={(event) => setDraftQuery(event.target.value)}
          enterKeyHint="search"
        />
      </div>
      <Button type="submit" variant="primary" size="lg" iconEnd={ArrowRight}>
        Search
      </Button>
    </form>
  );
}

/**
 * Editorial listing header with breadcrumbs, optional Champagne-toned eyebrow, single page H1,
 * short description, optional desktop right campaign visual (compactly omitted on mobile/search),
 * and an inline refinement search box on the Search Results route.
 */
export default function CategoryIntroduction({ context, searchQuery, onSearchSubmit }) {
  const isSearch = context.mode === 'search';

  return (
    <section className={styles.introBand} aria-labelledby="catalogue-page-heading">
      <Container size="wide">
        <div className={styles.introLayout} data-has-media={Boolean(context.media) && !isSearch}>
          <div className={styles.introCopy}>
            <CatalogueBreadcrumbs items={context.breadcrumbs} />
            {context.eyebrow && <p className={styles.eyebrow}>{context.eyebrow}</p>}
            <h1 id="catalogue-page-heading" className={styles.heading}>
              {context.heading}
            </h1>
            {context.description && <p className={styles.description}>{context.description}</p>}

            {isSearch && onSearchSubmit && (
              <InlineSearchForm
                key={searchQuery ?? ''}
                initialQuery={searchQuery}
                onSearchSubmit={onSearchSubmit}
              />
            )}
          </div>

          {context.media && !isSearch && (
            <div className={styles.introMediaWrap}>
              <figure className={styles.introMedia}>
                <img
                  className={styles.introImg}
                  src={context.media.src}
                  alt={context.media.alt}
                  width={960}
                  height={720}
                  decoding="async"
                />
              </figure>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
