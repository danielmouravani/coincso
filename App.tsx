import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ReportPage from './pages/ReportPage';
import CollectionPage from './pages/CollectionPage';
import DepositPage from './pages/DepositPage';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<ReportPage />} />
          <Route path="collect" element={<CollectionPage />} />
          <Route path="deposit" element={<DepositPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;