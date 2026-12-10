import { Outlet } from 'react-router';

/** Bare shell for internal routes (design system): skip link and main, no storefront chrome. */
export default function RootLayout() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}
