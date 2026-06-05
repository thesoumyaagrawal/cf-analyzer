import { lazy, Suspense } from 'react';

import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';

import { motion } from 'framer-motion';

import { Navbar } from '@/components/layout/Navbar';

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const ComparePage = lazy(() => import('@/features/compare/ComparePage'));

function PageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
    >
      {children}
    </motion.div>
  );
}

function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-6">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  );
}

const PageLoader = () => (
  <div className="flex h-screen items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
  </div>
);

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/compare" element={<ComparePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
