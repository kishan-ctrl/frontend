import { useState } from 'react';
import { ChevronRight, ChevronDown, Plus, Edit2, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';

const CategoryTreeNode = ({
  node,
  level = 0,
  expanded = true,
  selected = null,
  onSelect,
  onAddSub,
  onEdit,
  onDelete,
}) => {
  const [isOpen, setIsOpen] = useState(expanded);
  const isSelected = selected === node._id;
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <div
        className={clsx(
          'flex items-center gap-1 px-3 py-1.5 rounded-lg cursor-pointer transition-colors text-sm',
          isSelected
            ? 'bg-orange-500/30 text-orange-300'
            : 'text-gray-300 hover:bg-[#2d3154]'
        )}
        style={{ paddingLeft: `${level * 16 + 12}px` }}
        onClick={() => onSelect?.(node)}
      >
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
            className="p-0.5"
          >
            {isOpen ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>
        ) : (
          <span className="w-5" />
        )}
        <span className="flex-1">{node.name}</span>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddSub?.(node);
            }}
            className="p-0.5 text-gray-500 hover:text-orange-400"
            title="Add subcategory"
          >
            <Plus size={12} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(node);
            }}
            className="p-0.5 text-gray-500 hover:text-blue-400"
            title="Edit"
          >
            <Edit2 size={12} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(node._id);
            }}
            className="p-0.5 text-gray-500 hover:text-red-400"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {isOpen && hasChildren && (
        <div className="group">
          {node.children.map((child) => (
            <CategoryTreeNode
              key={child._id}
              node={child}
              level={level + 1}
              expanded={expanded}
              selected={selected}
              onSelect={onSelect}
              onAddSub={onAddSub}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const CategoryTree = ({
  nodes = [],
  expandAll = true,
  selected = null,
  onSelect,
  onAddSub,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="space-y-1">
      {nodes.map((node) => (
        <CategoryTreeNode
          key={node._id}
          node={node}
          expanded={expandAll}
          selected={selected}
          onSelect={onSelect}
          onAddSub={onAddSub}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default CategoryTree;
