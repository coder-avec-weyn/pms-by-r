import { useDroppable } from '@dnd-kit/core';
import { TaskCard } from './TaskCard';
import { Task } from '../TasksPage';
import { Card } from '../ui/card';

const COLUMNS = [
  { id: 'backlog', title: 'Backlog', color: 'bg-slate-100' },
  { id: 'todo', title: 'To Do', color: 'bg-blue-100' },
  { id: 'in_progress', title: 'In Progress', color: 'bg-yellow-100' },
  { id: 'review', title: 'Review', color: 'bg-purple-100' },
  { id: 'completed', title: 'Completed', color: 'bg-green-100' },
];

interface KanbanBoardProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function KanbanBoard({ tasks, onTaskClick }: KanbanBoardProps) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNS.map((column) => (
        <KanbanColumn
          key={column.id}
          column={column}
          tasks={tasks.filter(t => (t.status || 'backlog') === column.id)}
          onTaskClick={onTaskClick}
        />
      ))}
    </div>
  );
}

interface KanbanColumnProps {
  column: { id: string; title: string; color: string };
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

function KanbanColumn({ column, tasks, onTaskClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div className="flex-shrink-0 w-80">
      <Card className={`${column.color} p-4 h-full`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">{column.title}</h3>
          <span className="text-sm text-slate-600 bg-white px-2 py-1 rounded-full">
            {tasks.length}
          </span>
        </div>
        
        <div
          ref={setNodeRef}
          className={`space-y-3 min-h-[500px] transition-colors ${
            isOver ? 'bg-blue-50 rounded-lg' : ''
          }`}
        >
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task)} />
          ))}
        </div>
      </Card>
    </div>
  );
}