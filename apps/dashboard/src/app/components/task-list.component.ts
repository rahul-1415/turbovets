// apps/dashboard/src/app/components/task-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Store } from '@ngrx/store';

import * as TasksActions from '../store/tasks.actions';
import { Task } from '../models/task.model';
import { TaskChartComponent } from './task-chart.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TaskChartComponent],
  templateUrl: './task-list.component.html',
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  userRole: string = '';
  filterStatus: string = '';
  filterCategory: string = '';
  sortKey: string = 'title';
  sortAsc: boolean = true;

  constructor(
    private store: Store<{ tasks: { tasks: Task[] } }>,
    private router: Router
  ) {
    this.store.select(state => state.tasks.tasks).subscribe(tasks => {
      this.tasks = tasks || [];
      this.applyFiltersAndSort();
    });
    this.userRole = localStorage.getItem('userRole') || '';
  }

  ngOnInit() {
    this.store.dispatch(TasksActions.loadTasks());
  }

  applyFiltersAndSort() {
    this.filteredTasks = this.tasks.filter(task => {
      const statusMatch = this.filterStatus ? task.status === this.filterStatus : true;
      const categoryMatch = this.filterCategory ? task.category === this.filterCategory : true;
      return statusMatch && categoryMatch;
    });

    const key = this.sortKey as keyof Task;
    this.filteredTasks.sort((a, b) => {
      const aVal = (a[key] ?? '').toString().toLowerCase();
      const bVal = (b[key] ?? '').toString().toLowerCase();
      if (aVal < bVal) return this.sortAsc ? -1 : 1;
      if (aVal > bVal) return this.sortAsc ? 1 : -1;
      return 0;
    });
  }

  onSort(key: string) {
    if (this.sortKey === key) {
      this.sortAsc = !this.sortAsc;
    } else {
      this.sortKey = key;
      this.sortAsc = true;
    }
    this.applyFiltersAndSort();
  }

  markDone(task: Task) {
    if (task.status !== 'DONE') {
      this.store.dispatch(TasksActions.updateTaskStatus({ id: task.id, status: 'DONE' }));
    }
  }

  editTask(task: Task) {
    this.router.navigate(['/tasks', task.id, 'edit']);
  }

  deleteTask(task: Task) {
    this.store.dispatch(TasksActions.deleteTask({ id: task.id }));
  }

  newTask() {
    this.router.navigate(['/tasks/new']);
  }

  onFilterChange() {
    this.applyFiltersAndSort();
  }

  toggleDarkMode() {
    document.documentElement.classList.toggle('dark');
  }

  isDarkMode(): boolean {
    return document.documentElement.classList.contains('dark');
  }
}
