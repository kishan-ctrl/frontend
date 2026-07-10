import { useState, useRef, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';
import { clsx } from 'clsx';

const ActionDropdown = ({ actions = [] }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="p-1 text-gray-400 hover:text-gray-300 hover:bg-[#2d3154] rounded-lg transition-colors"
      >
        <MoreVertical size={16} />
      </button>

      {open && (
        <div className="absolute right-0 mt-1 w-44 bg-[#252f45] border border-[#2d3154] rounded-lg shadow-lg z-40">
          {actions.map((action, i) =>
            action.divider ? (
              <div key={i} className="border-t border-[#2d3154]" />
            ) : (
              <button
                key={i}
                onClick={() => {
                  action.onClick?.();
                  setOpen(false);
                }}
                className={clsx(
                  'w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors text-gray-300 hover:text-white',
                  action.danger
                    ? 'hover:bg-red-500/20 text-red-400 hover:text-red-300'
                    : 'hover:bg-[#2d3154]'
                )}
              >
                {action.icon}
                {action.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
};

export default ActionDropdown;
