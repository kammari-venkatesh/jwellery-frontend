import RouteErrorPage from '../components/feedback/RouteErrorPage';
import AdminLayout from '../layouts/AdminLayout';
import AdminFoundationPage from '../pages/AdminFoundationPage';
import NotFoundPage from '../pages/NotFoundPage';

/** Admin route table. Independent from the customer application's routes. */
export const routes = [
  {
    element: <AdminLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <AdminFoundationPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
