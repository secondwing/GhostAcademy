// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md
// @CODE:GRAPH-001:UI | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Header } from './components/common/Header';
import { HomePage } from './pages/HomePage';
import { NodeListPage } from './pages/NodeListPage';
import { NodeDetailPage } from './pages/NodeDetailPage';
import { NodeCreatePage } from './pages/NodeCreatePage';
import { NodeEditPage } from './pages/NodeEditPage';
import { GraphPage } from './pages/GraphPage';
import { NotFoundPage } from './pages/NotFoundPage';
import './styles/index.css';

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/nodes" element={<NodeListPage />} />
        <Route path="/nodes/create" element={<NodeCreatePage />} />
        <Route path="/nodes/graph" element={<GraphPage />} />
        <Route path="/nodes/:id" element={<NodeDetailPage />} />
        <Route path="/nodes/:id/edit" element={<NodeEditPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
