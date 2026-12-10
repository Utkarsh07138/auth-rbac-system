import Sidebar from "./Sidebar.jsx";

/**
 * Shared shell for all authenticated dashboard pages.
 * Renders the persistent sidebar alongside the page content.
 */
export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
