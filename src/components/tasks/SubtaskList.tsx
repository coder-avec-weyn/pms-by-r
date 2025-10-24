import { useState } from 'react';
import { Task } from '../TasksPage';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Checkbox } from '../ui/checkbox';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '../ui/use-toast';

interface SubtaskListProps {
  parentTaskId: string;
  subtasks: Task[];
  onUpdate: () => void;
}

export function SubtaskList({ parentTaskId, subtasks, onUpdate }: SubtaskListProps) {
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleAddSubtask = async () => {
    if (!newSubtaskTitle.trim()) return;

    const { error } = await supabase.from('tasks').insert([
      {
        title: newSubtaskTitle,
        parent_task_id: parentTaskId,
        status: 'todo',
        created_by: user?.id,
        position: subtasks.length,
      },
    ]);

    if (error) {
      toast({ title: 'Error creating subtask', variant: 'destructive' });
    } else {
      setNewSubtaskTitle('');
      setIsAdding(false);
      onUpdate();
    }
  };

  const handleToggleSubtask = async (subtask: Task, checked: boolean) => {
    const { error } = await supabase
      .from('tasks')
      .update({ status: checked ? 'completed' : 'todo' })
      .eq('id', subtask.id);

    if (error) {
      toast({ title: 'Error updating subtask', variant: 'destructive' });
    } else {
      onUpdate();
    }
  };

  const handleDeleteSubtask = async (subtaskId: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', subtaskId);

    if (error) {
      toast({ title: 'Error deleting subtask', variant: 'destructive' });
    } else {
      toast({ title: 'Subtask deleted' });
      onUpdate();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-sm">Subtasks ({subtasks.length})</h4>
        {!isAdding && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Subtask
          </Button>
        )}
      </div>

      {isAdding && (
        <div className="flex gap-2">
          <Input
            placeholder="Subtask title..."
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddSubtask();
              if (e.key === 'Escape') {
                setIsAdding(false);
                setNewSubtaskTitle('');
              }
            }}
            autoFocus
          />
          <Button type="button" size="sm" onClick={handleAddSubtask}>
            Add
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setIsAdding(false);
              setNewSubtaskTitle('');
            }}
          >
            Cancel
          </Button>
        </div>
      )}

      <div className="space-y-2">
        {subtasks.map((subtask) => (
          <div
            key={subtask.id}
            className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg group"
          >
            <Checkbox
              checked={subtask.status === 'completed'}
              onCheckedChange={(checked) => handleToggleSubtask(subtask, checked as boolean)}
            />
            <span
              className={`flex-1 ${
                subtask.status === 'completed' ? 'line-through text-slate-500' : ''
              }`}
            >
              {subtask.title}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => handleDeleteSubtask(subtask.id)}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        ))}

        {subtasks.length === 0 && !isAdding && (
          <p className="text-sm text-slate-500 text-center py-8">
            No subtasks yet. Click "Add Subtask" to create one.
          </p>
        )}
      </div>
    </div>
  );
}