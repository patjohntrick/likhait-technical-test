import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import HistoryPage from "./pages/HistoryPage";
import CategoryPage from "./pages/CategoryPage";
import { COLORS } from "./constants/colors";

const SIDEBAR_KEY = "sidebar-collapsed";

function App() {
  // ✅ initialize from localStorage (safe parse)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    const stored = localStorage.getItem(SIDEBAR_KEY);
    return stored ? JSON.parse(stored) : false;
  });

  const appStyle: React.CSSProperties = {
    display: "flex",
    minHeight: "100vh",
    background: COLORS.secondary.s01,
  };

  const mainStyle: React.CSSProperties = {
    flex: 1,
    marginLeft: isSidebarCollapsed ? "80px" : "360px",
    transition: "margin-left 0.3s ease",
  };

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_KEY, JSON.stringify(next));
      return next;
    });
  };

  // ✅ responsive + localStorage sync logic
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        setIsSidebarCollapsed(true);
        localStorage.setItem(SIDEBAR_KEY, JSON.stringify(true));
      }
    };

    handleResize(); // run on mount
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div style={appStyle}>
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />

      <main style={mainStyle}>
        <Routes>
          <Route path="/" element={<HistoryPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/categories" element={<CategoryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
