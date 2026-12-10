import { Outlet } from 'react-router';

/** Admin shell. Sidebar and authenticated chrome arrive in the admin dashboard phase. */
export default function AdminLayout() {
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
