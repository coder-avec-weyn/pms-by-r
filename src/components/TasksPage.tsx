import { useState, useEffect } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from './DashboardLayout';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { LayoutGrid, List, Plus, Filter } from 'lucide-react';
import { KanbanBoard } from './tasks/KanbanBoard';
import { TaskListView } from './tasks/TaskListView';
import { TaskModal } from './tasks/TaskModal';
import { TaskFilters } from './tasks/TaskFilters';
import { useToast } from './ui/use-toast';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string | null;
  priority: string | null;
  due_date: string | null;
  estimated_hours: number | null;
  actual_hours: number | null;
  project_id: string | null;
  parent_task_id: string | null;
  attachments: any[] | null;
  comments: string | null;
  position: number;
  created_at: string | null;
  created_by: string | null;
  project?: { id: string; name: string; };
}

export interface TaskFiltersType {
  project: string;
  priority: string;
  status: string;
  dueDateFrom: string;
  dueDateTo: string;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<TaskFiltersType>({
    project: 'all',
    priority: 'all',
    status: 'all',
    dueDateFrom: '',
    dueDateTo: '',
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    if (user) {
      fetchTasks();
      fetchProjects();
      subscribeToTasks();
    }
  }, [user, filters]);

  const fetchTasks = async () => {
    let query = supabase
      .from('tasks')
      .select('*, project:projects(id, name)')
      .is('parent_task_id', null)
      .order('position');

    if (filters.project !== 'all') {
      query = query.eq('project_id', filters.project);
    }
    if (filters.priority !== 'all') {
      query = query.eq('priority', filters.priority);
    }
    if (filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }
    if (filters.dueDateFrom) {
      query = query.gte('due_date', filters.dueDateFrom);
    }
    if (filters.dueDateTo) {
      query = query.lte('due_date', filters.dueDateTo);
    }

    const { data, error } = await query;
    if (error) {
      toast({ title: 'Error fetching tasks', variant: 'destructive' });
    } else {
      setTasks(data || []);
    }
  };

  const fetchProjects = async () => {
    const { data } = await supabase
      .from('projects')
      .select('id, name')
      .order('name');
    setProjects(data || []);
  };

  const subscribeToTasks = () => {
    const channel = supabase
      .channel('tasks-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        fetchTasks();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as string;

    const task = tasks.find(t => t.id === taskId);
    if (!task || task.status === newStatus) return;

    // Optimistic update
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, status: newStatus } : t
    ));

    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', taskId);

    if (error) {
      toast({ title: 'Error updating task', variant: 'destructive' });
      fetchTasks();
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleCreateTask = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleTaskSave = async () => {
    setIsModalOpen(false);
    setSelectedTask(null);
    await fetchTasks();
  };

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Tasks</h1>
            <p className="text-slate-600 mt-1">Manage your tasks and workflow</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <Button onClick={handleCreateTask}>
              <Plus className="h-4 w-4 mr-2" />
              New Task
            </Button>
          </div>
        </div>

        {showFilters && (
          <TaskFilters
            filters={filters}
            setFilters={setFilters}
            projects={projects}
          />
        )}

        <Tabs value={view} onValueChange={(v) => setView(v as 'kanban' | 'list')}>
          <TabsList>
            <TabsTrigger value="kanban">
              <LayoutGrid className="h-4 w-4 mr-2" />
              Kanban
            </TabsTrigger>
            <TabsTrigger value="list">
              <List className="h-4 w-4 mr-2" />
              List
            </TabsTrigger>
          </TabsList>

          <TabsContent value="kanban" className="mt-6">
            <DndContext
              sensors={sensors}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <KanbanBoard tasks={tasks} onTaskClick={handleTaskClick} />
              <DragOverlay>
                {activeTask && (
                  <div className="bg-white p-4 rounded-lg shadow-lg border-2 border-blue-500 opacity-90">
                    <h3 className="font-semibold">{activeTask.title}</h3>
                  </div>
                )}
              </DragOverlay>
            </DndContext>
          </TabsContent>

          <TabsContent value="list" className="mt-6">
            <TaskListView tasks={tasks} onTaskClick={handleTaskClick} />
          </TabsContent>
        </Tabs>

        <TaskModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTask(null);
          }}
          task={selectedTask}
          projects={projects}
          onSave={handleTaskSave}
        />
      </div>
    </DashboardLayout>
  );
}