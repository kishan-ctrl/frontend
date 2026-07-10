import { useEffect, useMemo, useState } from 'react';
import { useGetTablesQuery }            from '../../features/seating/tableApi';
import { connectSocket }                from '../../services/socketClient';
import { useTableSocket }               from '../../hooks/useTableSocket';
import WaiterHeader                     from '../../components/waiter/WaiterHeader';
import FloorPlanView                    from '../../components/waiter/FloorPlanView';
import TableOrderPanel                  from '../../components/waiter/TableOrderPanel';
import CreateTableModal                 from '../../components/waiter/CreateTableModal';

const WaiterPage = () => {
  const [editLayout, setEditLayout] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [showCreateTable, setShowCreateTable] = useState(false);

  useEffect(() => {
    connectSocket();
  }, []);

  useTableSocket();

  const { data, isLoading, refetch } = useGetTablesQuery(undefined, {
    pollingInterval: 20000,
  });

  const tables = useMemo(() => {
    const tableList = data?.data?.tables || [];
    return tableList.filter((table) => table.isActive !== false);
  }, [data]);

  const counts = useMemo(() => ({
    available: tables.filter((table) => table.status === 'available').length,
    occupied:  tables.filter((table) => table.status === 'occupied').length,
    reserved:  tables.filter((table) => table.status === 'reserved').length,
  }), [tables]);

  const handlePanelClose = () => {
    setSelectedTable(null);
    refetch();
  };

  return (
    <div
      className="flex flex-col overflow-hidden bg-slate-900"
      style={{ height: 'calc(100vh - 48px)', margin: '-24px' }}
    >
      <WaiterHeader
        tableCount={tables.length}
        available={counts.available}
        occupied={counts.occupied}
        reserved={counts.reserved}
        editLayout={editLayout}
        onToggleEdit={() => setEditLayout((value) => !value)}
        onAddTable={() => setShowCreateTable(true)}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <FloorPlanView
            tables={tables}
            loading={isLoading}
            editLayout={editLayout}
            selectedTableId={selectedTable?._id}
            onSelectTable={setSelectedTable}
          />
        </div>

        {selectedTable && (
          <TableOrderPanel
            table={selectedTable}
            onClose={handlePanelClose}
            onTableUpdated={refetch}
          />
        )}
      </div>

      <CreateTableModal
        open={showCreateTable}
        onClose={() => setShowCreateTable(false)}
        onCreated={() => {
          setShowCreateTable(false);
          refetch();
        }}
      />
    </div>
  );
};

export default WaiterPage;
