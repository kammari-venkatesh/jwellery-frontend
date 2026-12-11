import { NavLink, useLocation } from 'react-router';

import CatalogueBreadcrumbs from '../../components/catalogue/CatalogueBreadcrumbs/CatalogueBreadcrumbs.jsx';
import { Container } from '../../components/layout';
import Button from '../../components/ui/Button.jsx';
import PageMeta from '../../components/seo/PageMeta.jsx';
import { ROBOTS_NOINDEX_FOLLOW } from '../../config/site.js';
import { CLIENT_CARE_LINKS, POLICY_LINKS, supportingPages } from '../../config/supportingPages.js';
import { SUPPORTING_SEO } from '../../seo/routeSeo.js';
import { breadcrumbJsonLd } from '../../seo/structuredData.js';
import NotFoundPage from '../NotFoundPage';

import {
  CareBody,
  ContactBody,
  FaqBody,
  LookbookBody,
  PrivacyBody,
  SizeGuideBody,
  StoryBody,
} from './bodies.jsx';
import styles from './content.module.css';

const BODIES = {
  story: StoryBody,
  lookbook: LookbookBody,
  faq: FaqBody,
  'size-guide': SizeGuideBody,
  care: CareBody,
  privacy: PrivacyBody,
  contact: ContactBody,
};

const KIND_LABEL = { editorial: 'Our House', support: 'Client Care', policy: 'Legal' };

/**
 * One lazy module for the Phase 13 supporting pages. The pathname picks the page definition in
 * `config/supportingPages.js`; its `kind` picks the layout (editorial, support or policy).
 */
export default function ContentPage() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const page = supportingPages[path];
  if (!page) return <NotFoundPage />;
  const seo = SUPPORTING_SEO[path];
  const Body = page.body ? BODIES[page.body] : null;
  const Layout = { editorial: EditorialLayout, support: SupportLayout, policy: PolicyLayout }[
    page.kind
  ];

  return (
    <div className={styles.page} data-kind={page.kind} data-testid="content-page">
      <PageMeta
        title={page.title}
        description={seo?.description ?? page.intro}
        path={path}
        robots={seo?.robots ?? ROBOTS_NOINDEX_FOLLOW}
        jsonLd={breadcrumbJsonLd(
          [{ label: 'Home', to: '/' }, { label: page.breadcrumb ?? page.title }],
          path,
        )}
      />
      <Container size="wide">
        <CatalogueBreadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: KIND_LABEL[page.kind] },
            { label: page.breadcrumb ?? page.title },
          ]}
        />
      </Container>
      <Layout page={page} path={path} Body={Body} />
    </div>
  );
}

function Sections({ sections, numbered = false }) {
  return sections.map((section, index) => (
    <section key={section.heading} className={styles.section} aria-labelledby={`s-${index}`}>
      <h2 id={`s-${index}`} className={styles.sectionHeading}>
        {numbered && <span className={styles.sectionNumber}>{index + 1}.</span>}
        {section.heading}
      </h2>
      {section.paragraphs?.map((text) => (
        <p key={text} className={styles.paragraph}>
          {text}
        </p>
      ))}
      {section.list && (
        <ul className={styles.list}>
          {section.list.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </section>
  ));
}

function EditorialLayout({ page, Body }) {
  return (
    <Container size="wide">
      <header className={styles.editorialHeader}>
        <p className={styles.eyebrow}>{page.eyebrow}</p>
        <h1 className={styles.editorialTitle}>{page.title}</h1>
        <p className={styles.editorialIntro}>{page.intro}</p>
      </header>
      {Body && <Body page={page} />}
      {page.sections.length > 0 && (
        <div className={styles.editorialBody}>
          <Sections sections={page.sections} />
        </div>
      )}
      {page.links && (
        <div className={styles.editorialLinks}>
          {page.links.map((link, index) => (
            <Button key={link.to} to={link.to} variant={index ? 'secondary' : 'primary'}>
              {link.label}
            </Button>
          ))}
        </div>
      )}
    </Container>
  );
}

function SideNav({ label, links }) {
  return (
    <nav aria-label={label} className={styles.sideNav}>
      <p className={styles.sideNavTitle}>{label}</p>
      <ul>
        {links.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} end className={styles.sideNavLink}>
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SupportLayout({ page, Body }) {
  return (
    <Container size="wide">
      <div className={styles.columns}>
        <div className={styles.mainColumn}>
          <header className={styles.supportHeader}>
            <p className={styles.eyebrow}>{page.eyebrow}</p>
            <h1 className={styles.supportTitle}>{page.title}</h1>
            <p className={styles.lede}>{page.intro}</p>
          </header>
          <div className={styles.prose}>
            <Sections sections={page.sections} />
            {Body && <Body page={page} />}
          </div>
        </div>
        <SideNav label="Client care" links={CLIENT_CARE_LINKS} />
      </div>
    </Container>
  );
}

function PolicyLayout({ page, Body }) {
  return (
    <Container size="wide">
      <div className={styles.columns}>
        <article className={styles.mainColumn}>
          <header className={styles.policyHeader}>
            <p className={styles.eyebrow}>{page.eyebrow}</p>
            <h1 className={styles.policyTitle}>{page.title}</h1>
            <p className={styles.lede}>{page.intro}</p>
            <p className={styles.status} data-testid="policy-status">
              <strong>Draft — awaiting approval.</strong> This page is a foundation for review. It
              is not yet in force and is not legal advice.
            </p>
          </header>
          <div className={styles.prose}>
            <Sections sections={page.sections} numbered />
            {Body && <Body page={page} />}
          </div>
        </article>
        <SideNav label="Policies" links={POLICY_LINKS} />
      </div>
    </Container>
  );
}
