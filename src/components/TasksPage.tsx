import DashboardLayout from './DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { CheckSquare } from 'lucide-react';

export default function TasksPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tasks</h1>
          <p className="text-slate-600 mt-1">Track and manage your tasks</p>
        </div>
        
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5" />
              Task Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">Tasks page content coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}