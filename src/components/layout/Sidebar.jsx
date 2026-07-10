import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch }  from 'react-redux';
import { toggleSidebar }             from '../../features/ui/uiSlice';
import { usePermission }             from '../../hooks/usePermission';
import {
  LayoutDashboard, ShoppingCart, UtensilsCrossed, Monitor,
  MapPin, Package, Tag, Users, BarChart2, Store,
  ChefHat, ChevronLeft, ChevronRight, ChevronDown,
  Globe, FolderTree, ShoppingBag, Settings2,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Tv } from 'lucide-react';

// Top-level nav items
const NAV_ITEMS = [
  { label: 'Dashboard',  path: '/dashboard',  icon: LayoutDashboard, module: 'dashboard' },
  { label: 'Orders',     path: '/orders',     icon: ShoppingCart,    module: 'orders'    },
  { label: 'POS',        path: '/pos',        icon: Monitor,         module: 'pos'       },
  { label: 'Kitchen',    path: '/kitchen',    icon: ChefHat,         module: 'kitchen'   },
  { label: 'Tables',     path: '/tables',     icon: MapPin,          module: 'seating'   },
  { label: 'Display', path: '/takeaway-display', icon: Tv, module: 'display' },
  { label: 'Inventory',  path: '/inventory',  icon: Package,         module: 'inventory' },
  { label: 'Promotions', path: '/promotions', icon: Tag,             module: 'promotions'},
  { label: 'Branches',   path: '/branches',   icon: Store,           module: 'branches'  },
  { label: 'Users',      path: '/users',      icon: Users,           module: 'users'     },
  { label: 'Reports',    path: '/reports',    icon: BarChart2,       module: 'reports'   },
  { label: 'Sessions',   path: '/sessions',   icon: Monitor,         module: 'sessions'  },
];

// Menus nested group
const MENU_SUBNAV = [
  { label: 'All Menus',    path: '/menu',              icon: UtensilsCrossed },
  { label: 'Online Menus', path: '/menu/online',       icon: Globe           },
  { label: 'Categories',   path: '/menu/categories',   icon: FolderTree      },
  { label: 'Products',     path: '/menu/products',     icon: ShoppingBag     },
  { label: 'Options',      path: '/menu/options',      icon: Settings2       },
];

const Sidebar = () => {
  const dispatch      = useDispatch();
  const location      = useLocation();
  const sidebarOpen   = useSelector((s) => s.ui.sidebarOpen);
  const { can }       = usePermission();
  const [menuOpen, setMenuOpen] = useState(
    location.pathname.startsWith('/menu')
  );

  const isMenuActive = location.pathname.startsWith('/menu');

  return (
    <aside className={clsx(
      'fixed top-0 left-0 h-full bg-[#1e2235] border-r border-[#2d3154] z-40 transition-all duration-300 flex flex-col',
      sidebarOpen ? 'w-64' : 'w-16'
    )}>
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-[#2d3154]">
        {sidebarOpen && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <UtensilsCrossed size={16} className="text-white" />
            </div>
            <span className="font-bold text-white text-sm">RestoPOS</span>
          </div>
        )}
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="p-1.5 rounded-lg hover:bg-[#2d3154] text-gray-500 ml-auto"
        >
          {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto scrollbar-hide">

        {/* ── Menus Group ──────────────────────────── */}
        {can('menu') && (
          <div>
            {/* Group Header */}
            <button
              onClick={() => sidebarOpen && setMenuOpen((v) => !v)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isMenuActive
                  ? 'bg-orange-500/20 text-orange-400'
                  : 'text-gray-400 hover:bg-[#2d3154] hover:text-gray-200'
              )}
            >
              <div className={clsx(
                'relative shrink-0',
                isMenuActive && 'before:absolute before:-left-0.5 before:top-0 before:h-full before:w-0.5 before:bg-orange-500 before:rounded-full'
              )}>
                <UtensilsCrossed size={18} className={isMenuActive ? 'text-orange-400' : ''} />
              </div>
              {sidebarOpen && (
                <>
                  <span className="flex-1 text-left">Menus</span>
                  <ChevronDown size={14} className={clsx('transition-transform', menuOpen && 'rotate-180')} />
                </>
              )}
            </button>

            {/* Sub items */}
            {sidebarOpen && menuOpen && (
              <div className="ml-4 mt-0.5 space-y-0.5 border-l border-[#2d3154] pl-3">
                {MENU_SUBNAV.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/menu'}
                    className={({ isActive }) => clsx(
                      'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                      isActive
                        ? 'text-orange-400 bg-orange-500/10'
                        : 'text-gray-500 hover:text-gray-200 hover:bg-[#2d3154]'
                    )}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}

            {/* Collapsed: show dot indicator */}
            {!sidebarOpen && isMenuActive && (
              <div className="w-1 h-8 bg-orange-500 rounded-full absolute left-0 mt-1" />
            )}
          </div>
        )}

        {/* ── Other Nav Items ───────────────────────── */}
        {NAV_ITEMS.filter((item) => can(item.module)).map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary-500/10 text-primary-400'
                : 'text-gray-500 hover:bg-[#2d3154] hover:text-gray-200'
            )}
            title={!sidebarOpen ? item.label : undefined}
          >
            <item.icon size={18} className="shrink-0" />
            {sidebarOpen && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;