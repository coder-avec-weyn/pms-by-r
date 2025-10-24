import DashboardLayout from './DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Clock } from 'lucide-react';

export default function TimeTrackingPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Time Tracking</h1>
          <p className="text-slate-600 mt-1">Track time spent on projects and tasks</p>
        </div>
        
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Time Entries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">Time tracking page content coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}