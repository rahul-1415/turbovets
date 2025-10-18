// apps/dashboard/src/app/models/task.model.ts
export interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  category: string | null;
  org: any;  // organization info, could be object with id/name
}
