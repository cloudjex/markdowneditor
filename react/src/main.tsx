import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

import Loading from '@/components/loading';
import AccountSettingsPage from '@/pages/account_settings_page';
import AuthPage from '@/pages/auth_page';
import InformationPage from '@/pages/information_page';
import NodePage from '@/pages/node_page';


export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="/node/:node_id" element={<NodePage />} />
        <Route path="/settings" element={<AccountSettingsPage />} />
        <Route path="/information" element={<InformationPage />} />
      </Routes>
    </Router>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Loading />
    <App />
  </StrictMode>
);
