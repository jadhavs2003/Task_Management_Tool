"use client";

import { usePathname } from "next/navigation";
import PublicNavbar from "./public/PublicNavbar";
import DashboardNavbar from "./dashboard/DashboardNavbar";

const Navbar: React.FC = () => {
  const pathname = usePathname();

  // Check if the current route is an admin or employee dashboard
  const isDashboardRoute = pathname?.startsWith("/admin") || pathname?.startsWith("/employee");

  // Render appropriate navbar based on route
  if (isDashboardRoute) {
    return <DashboardNavbar />;
  }

  return <PublicNavbar />;
};

export default Navbar;

