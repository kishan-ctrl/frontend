import { LayoutGrid, Plus, Save, X, Users, Clock } from 'lucide-react';

const WaiterHeader = ({
  tableCount, available, occupied, reserved,
  editLayout, onToggleEdit, onAddTable,
}) => (
  <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 shrink-0">
    <div className="flex items-center gap-4 flex-wrap">

      {/* Brand */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-base">
          🍽️
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-none">Floor Plan</p>
          <p className="text-xs text-slate-400 mt-0.5">{tableCount} tables</p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3">
        <StatChip color="bg-emerald-500" label="Available" value={available} />
        <StatChip color="bg-red-500"     label="Occupied"  value={occupied}  />
        <StatChip color="bg-purple-500"  label="Reserved"  value={reserved}  />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={onAddTable}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium transition-colors"
        >
          <Plus size={13} /> Add Table
        </button>

        <button
          onClick={onToggleEdit}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            editLayout
              ? 'bg-emerald-500 hover:bg-emerald-400 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
          }`}
        >
          {editLayout
            ? <><Save size={13} /> Done Editing</>
            : <><LayoutGrid size={13} /> Edit Layout</>}
        </button>
      </div>
    </div>

    {editLayout && (
      <p className="text-xs text-amber-400 mt-2 flex items-center gap-1.5">
        <span className="inline-block w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
        Drag tables to reposition — changes save automatically
      </p>
    )}
  </header>
);

const StatChip = ({ color, label, value }) => (
  <div className="flex items-center gap-1.5">
    <span className={`w-2 h-2 rounded-full ${color}`} />
    <span className="text-xs text-slate-400">{label}</span>
    <span className="text-xs font-bold text-white">{value}</span>
  </div>
);

export default WaiterHeader;