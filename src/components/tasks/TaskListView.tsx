import { Task } from '../TasksPage';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { format } from 'date-fns';
import { supabase } from '@/lib/supabase';

interface TaskListViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function TaskListView({ tasks, onTaskClick }: TaskListViewProps) {
  const priorityColors = {
    high: 'bg-red-500',
    medium: 'bg-yellow-500',
    low: 'bg-green-500',
  };

  const statusLabels = {
    backlog: 'Backlog',
    todo: 'To Do',
    in_progress: 'In Progress',
    review: 'Review',
    completed: 'Completed',
  };

  const handleCheckboxChange = async (task: Task, checked: boolean) => {
    await supabase
      .from('tasks')
      .update({ status: checked ? 'completed' : 'todo' })
      .eq('id', task.id);
  };

  return (
    <div className="bg-white rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12"></TableHead>
            <TableHead>Task</TableHead>
            <TableHead>Project</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Est. Hours</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => (
            <TableRow
              key={task.id}
              className="cursor-pointer hover:bg-slate-50"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('[role="checkbox"]')) return;
                onTaskClick(task);
              }}
            >
              <TableCell>
                <Checkbox
                  checked={task.status === 'completed'}
                  onCheckedChange={(checked) => handleCheckboxChange(task, checked as boolean)}
                />
              </TableCell>
              <TableCell>
                <div>
                  <div className="font-medium">{task.title}</div>
                  {task.description && (
                    <div className="text-sm text-slate-500 line-clamp-1">
                      {task.description}
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {task.project && (
                  <Badge variant="secondary">{task.project.name}</Badge>
                )}
              </TableCell>
              <TableCell>
                {task.priority && (
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        priorityColors[task.priority as keyof typeof priorityColors]
                      }`}
                    />
                    <span className="capitalize">{task.priority}</span>
                  </div>
                )}
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  {statusLabels[task.status as keyof typeof statusLabels] || task.status}
                </Badge>
              </TableCell>
              <TableCell>
                {task.due_date && format(new Date(task.due_date), 'MMM d, yyyy')}
              </TableCell>
              <TableCell>{task.estimated_hours || '-'}</TableCell>
            </TableRow>
          ))}
          {tasks.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                No tasks found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}