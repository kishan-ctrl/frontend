import { useState, useRef, useCallback, useEffect } from 'react';
import TableChip       from './TableChip';
import { useSaveLayoutMutation } from '../../features/seating/tableApi';
import toast            from 'react-hot-toast';

const GRID   = 20;   // snap-to-grid px
const snap   = (v) => Math.round(v / GRID) * GRID;

const FloorPlan = ({ tables, loading, editLayout, selectedTableId, onSelectTable }) => {
  const canvasRef   = useRef(null);
  const dragging    = useRef(null);   // { tableId, startX, startY, origX, origY }
  const [positions, setPositions] = useState({});
  const [saveLayout, { isLoading: saving }] = useSaveLayoutMutation();

  // Initialise positions from table data
  useEffect(() => {
    const pos = {};
    tables.forEach((t) => {
      pos[t._id] = t.position || { x: 40, y: 40 };
    });
    setPositions(pos);
  }, [tables]);

  // ── Drag handlers ─────────────────────────────────
  const onMouseDown = useCallback((e, tableId) => {
    if (!editLayout) return;
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    dragging.current = {
      tableId,
      startX:  e.clientX,
      startY:  e.clientY,
      origX:   positions[tableId]?.x || 0,
      origY:   positions[tableId]?.y || 0,
      canvasX: rect.left,
      canvasY: rect.top,
      canvasW: rect.width,
      canvasH: rect.height,
    };
  }, [editLayout, positions]);

  const onMouseMove = useCallback((e) => {
    if (!dragging.current) return;
    const { tableId, startX, startY, origX, origY, canvasW, canvasH } = dragging.current;
    const dx  = e.clientX - startX;
    const dy  = e.clientY - startY;
    const newX = Math.max(0, Math.min(snap(origX + dx), canvasW  - 140));
    const newY = Math.max(0, Math.min(snap(origY + dy), canvasH  - 100));
    setPositions((prev) => ({ ...prev, [tableId]: { x: newX, y: newY } }));
  }, []);

  const onMouseUp = useCallback(async () => {
    if (!dragging.current) return;
    dragging.current = null;

    // Auto-save layout
    const payload = Object.entries(positions).map(([_id, position]) => ({ _id, position }));
    try {
      await saveLayout(payload).unwrap();
    } catch {
      toast.error('Failed to save layout');
    }
  }, [positions, saveLayout]);

  // Touch support
  const onTouchStart = useCallback((e, tableId) => {
    if (!editLayout) return;
    const touch = e.touches[0];
    const rect  = canvasRef.current.getBoundingClientRect();
    dragging.current = {
      tableId,
      startX:  touch.clientX,
      startY:  touch.clientY,
      origX:   positions[tableId]?.x || 0,
      origY:   positions[tableId]?.y || 0,
      canvasX: rect.left,
      canvasY: rect.top,
      canvasW: rect.width,
      canvasH: rect.height,
    };
  }, [editLayout, positions]);

  const onTouchMove = useCallback((e) => {
    if (!dragging.current) return;
    e.preventDefault();
    const touch = e.touches[0];
    const { tableId, startX, startY, origX, origY, canvasW, canvasH } = dragging.current;
    const dx  = touch.clientX - startX;
    const dy  = touch.clientY - startY;
    const newX = Math.max(0, Math.min(snap(origX + dx), canvasW - 140));
    const newY = Math.max(0, Math.min(snap(origY + dy), canvasH - 100));
    setPositions((prev) => ({ ...prev, [tableId]: { x: newX, y: newY } }));
  }, []);

  const onTouchEnd = useCallback(async () => {
    if (!dragging.current) return;
    dragging.current = null;
    const payload = Object.entries(positions).map(([_id, position]) => ({ _id, position }));
    try {
      await saveLayout(payload).unwrap();
    } catch {
      toast.error('Failed to save layout');
    }
  }, [positions, saveLayout]);

  if (loading) return (
    <div className="flex items-center justify-center h-full text-slate-500">
      <div className="w-8 h-8 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div
      ref={canvasRef}
      className="relative w-full h-full overflow-hidden"
      style={{
        backgroundImage: `
          linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)
        `,
        backgroundSize: `${GRID}px ${GRID}px`,
        backgroundPosition: '0 0',
      }}
      onMouseMove={editLayout ? onMouseMove : undefined}
      onMouseUp={editLayout   ? onMouseUp   : undefined}
      onMouseLeave={editLayout? onMouseUp   : undefined}
      onTouchMove={editLayout ? onTouchMove : undefined}
      onTouchEnd={editLayout  ? onTouchEnd  : undefined}
    >
      {tables.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 gap-2">
          <span className="text-5xl">🪑</span>
          <p className="text-sm font-medium">No tables yet</p>
          <p className="text-xs">Click "Add Table" to create your floor plan</p>
        </div>
      )}

      {tables.map((table) => {
        const pos = positions[table._id] || table.position || { x: 40, y: 40 };
        return (
          <div
            key={table._id}
            style={{
              position:  'absolute',
              left:      pos.x,
              top:       pos.y,
              cursor:    editLayout ? 'grab' : 'pointer',
              userSelect:'none',
              zIndex:    selectedTableId === table._id ? 20 : 10,
              transition: dragging.current?.tableId === table._id ? 'none' : 'left 0.1s, top 0.1s',
            }}
            onMouseDown={(e) => onMouseDown(e, table._id)}
            onTouchStart={(e) => onTouchStart(e, table._id)}
            onClick={() => !editLayout && onSelectTable(table)}
          >
            <TableChip
              table={table}
              selected={selectedTableId === table._id}
              editMode={editLayout}
            />
          </div>
        );
      })}

      {saving && (
        <div className="absolute bottom-4 right-4 bg-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
          <div className="w-2 h-2 border border-slate-400 border-t-transparent rounded-full animate-spin" />
          Saving...
        </div>
      )}

      {editLayout && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs px-4 py-2 rounded-full">
          Drag tables to position them · Changes save automatically
        </div>
      )}
    </div>
  );
};

export default FloorPlan;