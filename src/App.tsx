import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { UploadsPage } from '@/pages/UploadsPage';
import { UploadCsvPage } from '@/pages/UploadCsvPage';
import { UploadDetailPage } from '@/pages/UploadDetailPage';
import { ReviewPage } from '@/pages/ReviewPage';
import { AuditLogPage } from '@/pages/AuditLogPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Layout */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/uploads" element={<UploadsPage />} />
            <Route path="/uploads/new" element={<UploadCsvPage />} />
            <Route path="/uploads/:uploadId" element={<UploadDetailPage />} />
            <Route path="/uploads/:uploadId/review" element={<ReviewPage />} />
            <Route path="/audit-log" element={<AuditLogPage />} />
          </Route>

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}

export default App;
