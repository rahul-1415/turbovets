// apps/dashboard/src/app/services/tasks.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Task } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TasksService {
  apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getTasks() {
    return this.http.get<Task[]>(`${this.apiUrl}/tasks`);
  }

  createTask(task: Partial<Task>) {
    return this.http.post<Task>(`${this.apiUrl}/tasks`, task);
  }

  updateTask(id: number, changes: Partial<Task>) {
    return this.http.put<Task>(`${this.apiUrl}/tasks/${id}`, changes);
  }

  deleteTask(id: number) {
    return this.http.delete(`${this.apiUrl}/tasks/${id}`);
  }
}
