import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

import AdminRoute from '../admin/auth/AdminRoute';
const AdminLayout = lazy(() => import('../admin/layout/AdminLayout'));

const HomePage = lazy(() => import('../pages/HomePage'));
const Grille = lazy(() => import('../pages/Grille'));
const CommentEcouter = lazy(() => import('../pages/CommentEcouter'));
const Newsletter = lazy(() => import('../pages/Newsletter'));
const Contact = lazy(() => import('../pages/Contact'));
const Historique = lazy(() => import('../pages/Historique'));
const Mixtapes = lazy(() => import('../pages/Mixtapes'));
const Presentation = lazy(() => import('../pages/Presentation'));
const MixtapeDetail = lazy(() => import('../pages/MixtapeDetail'));

const AdminLogin = lazy(() => import('../admin/auth/AdminLogin'));
const AdminDashboard = lazy(() => import('../admin/pages/AdminDashboard'));
const AdminMixtapes = lazy(() => import('../admin/pages/AdminMixtapes'));
const AdminGenres = lazy(() => import('../admin/pages/AdminGenres'));

export default function Router() {
  return (
    <Suspense
      fallback={
        <div role="status" aria-live="polite">
          Chargement...
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/grille" element={<Grille />} />
        <Route path="/comment_ecouter" element={<CommentEcouter />} />
        <Route path="/newsletter" element={<Newsletter />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/historique" element={<Historique />} />
        <Route path="/mixtapes" element={<Mixtapes />} />
        <Route path="/presentation" element={<Presentation />} />
        <Route path="/mixtapes/:id/:slug" element={<MixtapeDetail />} />

        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="mixtapes" element={<AdminMixtapes />} />
          <Route path="genres" element={<AdminGenres />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
