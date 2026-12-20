import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { AppLayout } from './layout/AppLayout.tsx';
import { Toasts } from './layout/Toasts.tsx';
import { HomePage } from './pages/home/HomePage.tsx';
import { ManagePluginsPage } from './pages/manage-plugins/ManagePluginsPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { PluginsProvider } from './registry/PluginsProvider.tsx';

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/plugins', element: <ManagePluginsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return (
    <PluginsProvider>
      <RouterProvider router={router} />
      <Toasts />
    </PluginsProvider>
  );
}
