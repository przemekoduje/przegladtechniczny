import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Crosshair, ClipboardCheck, Scale, HelpCircle } from 'lucide-react';

export default function BottomTabBar() {
  return (
    <nav className="bottom-tab-bar">
      <NavLink to="/" end className={({ isActive }) => `tab-item ${isActive ? 'active' : ''}`}>
        <Home size={19} />
        <span>Główna</span>
      </NavLink>

      <NavLink to="/audyt" className={({ isActive }) => `tab-item ${isActive ? 'active' : ''}`}>
        <Crosshair size={19} />
        <span>Audyt</span>
      </NavLink>

      <NavLink to="/zamow" className={({ isActive }) => `tab-item tab-cta ${isActive ? 'active' : ''}`}>
        <div className="tab-cta-bubble">
          <ClipboardCheck size={20} />
        </div>
        <span className="tab-cta-lbl">Zamów</span>
      </NavLink>

      <NavLink to="/warto-wiedziec" className={({ isActive }) => `tab-item ${isActive ? 'active' : ''}`}>
        <Scale size={19} />
        <span>Wiedza</span>
      </NavLink>

      <NavLink to="/faq" className={({ isActive }) => `tab-item ${isActive ? 'active' : ''}`}>
        <HelpCircle size={19} />
        <span>FAQ</span>
      </NavLink>
    </nav>
  );
}
