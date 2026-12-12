import React, {useEffect, useRef, useState} from "react";
import AdminTopbar from "./AdminTopbar";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import './AdminLayout.css';

const AdminLayout: React.FC = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const menuButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(()=>{
        setMenuOpen(false);
    }, [location])

    useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);
  
    return (
        <div className ={ `admin-layout ${menuOpen ? 'menu-open' : ''}`}>
            <button type="button" className = "admin-menu-toggle" aria-label="Toggle menu" aria-expanded={menuOpen} ref={menuButtonRef} onClick={() => setMenuOpen(previous => !previous)}>
               {menuOpen ? 'Close Menu' : 'Menu'}
            </button>
            <AdminSidebar />
            <div className = "admin-workspace">
               <AdminTopbar />

                <main className = "admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;