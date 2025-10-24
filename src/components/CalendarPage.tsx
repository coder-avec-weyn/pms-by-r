import DashboardLayout from './DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Calendar as CalendarIcon } from 'lucide-react';

export default function CalendarPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Calendar</h1>
          <p className="text-slate-600 mt-1">View project deadlines and schedules</p>
        </div>
        
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Project Calendar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">Calendar page content coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}