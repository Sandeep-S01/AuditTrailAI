import React from "react";
import Link from "next/link";
import { getAuthSession } from "@/lib/auth";
import { 
  LayoutDashboard, 
  History, 
  Bot, 
  Key, 
  Shield,
  Menu
} from "lucide-react";
import { UserButton } from "@clerk/nextjs";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAuthSession();

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    {
      label: "Action History",
      href: "/dashboard/logs",
      icon: <History size={18} />,
    },
    {
      label: "AI Agents",
      href: "/dashboard/agents",
      icon: <Bot size={18} />,
    },
    {
      label: "API Keys",
      href: "/dashboard/keys",
      icon: <Key size={18} />,
    },
  ];

  return (
    <div className="app-container">
      {/* Hidden checkbox toggle for mobile sidebar */}
      <input type="checkbox" id="sidebar-toggle" className="sidebar-toggle" />

      {/* Mobile Top Header */}
      <header className="mobile-header">
        <label htmlFor="sidebar-toggle" className="sidebar-toggle-btn">
          <Menu size={22} />
        </label>
        <div className="mobile-logo">
          <Shield className="logo-icon" size={20} />
          <span className="logo-text" style={{ fontSize: "16px" }}>AuditTrail AI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <UserButton />
        </div>
      </header>

      {/* Sidebar overlay backdrop for clicking outside to close */}
      <label htmlFor="sidebar-toggle" className="sidebar-overlay"></label>

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-container">
          <Shield className="logo-icon" size={24} />
          <span className="logo-text">AuditTrail AI</span>
        </div>

        <nav className="nav-links">
          {navItems.map((item) => (
            <Link 
              key={item.href} 
              href={item.href} 
              className="nav-link"
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div style={{ display: "flex", alignItems: "center" }}>
              <UserButton />
            </div>
            
            <div className="user-info">
              <span className="user-name">{session.userName}</span>
              <span className="user-org">{session.companyName}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-wrapper dashboard-shell-main">
        <div className="content-container">
          {children}
        </div>
      </main>
    </div>
  );
}
