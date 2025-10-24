import { useDraggable } from '@dnd-kit/core';
import { Task } from '../TasksPage';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { Calendar, Clock, Paperclip } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/lib/supabase';

interface TaskCardProps {
  task: Task;
  onClick: () => void;
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
      }
    : undefined;

  const priorityColors = {
    high: 'bg-red-500',
    medium: 'bg-yellow-500',
    low: 'bg-green-500',
  };

  const handleCheckboxChange = async (checked: boolean) => {
    await supabase
      .from('tasks')
      .update({ status: checked ? 'completed' : 'todo' })
      .eq('id', task.id);
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="p-4 bg-white cursor-move hover:shadow-md transition-shadow"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('[role="checkbox"]')) return;
        onClick();
      }}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={task.status === 'completed'}
          onCheckedChange={handleCheckboxChange}
          className="mt-1"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className="font-semibold text-slate-900 line-clamp-2">{task.title}</h4>
            {task.priority && (
              <div
                className={`w-3 h-3 rounded-full flex-shrink-0 ${
                  priorityColors[task.priority as keyof typeof priorityColors]
                }`}
                title={`${task.priority} priority`}
              />
            )}
          </div>

          {task.description && (
            <p className="text-sm text-slate-600 line-clamp-2 mb-3">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {task.project && (
              <Badge variant="secondary" className="text-xs">
                {task.project.name}
              </Badge>
            )}
            
            {task.due_date && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {format(new Date(task.due_date), 'MMM d')}
              </div>
            )}
            
            {task.estimated_hours && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {task.estimated_hours}h
              </div>
            )}

            {task.attachments && task.attachments.length > 0 && (
              <div className="flex items-center gap-1">
                <Paperclip className="h-3 w-3" />
                {task.attachments.length}
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}