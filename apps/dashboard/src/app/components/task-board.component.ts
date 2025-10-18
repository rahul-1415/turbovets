// apps/dashboard/src/app/components/task-board.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';
import { Store } from '@ngrx/store';
import * as TasksActions from '../store/tasks.actions';
import { Task } from '../models/task.model';

@Component({
  selector: 'app-task-board',
  standalone: true,
  templateUrl: './task-board.component.html',
  imports: [CommonModule, DragDropModule]
})
export class TaskBoardComponent implements OnInit {
  tasks: Task[] = [];
  todoTasks: Task[] = [];
  inProgressTasks: Task[] = [];
  doneTasks: Task[] = [];

  constructor(private store: Store<{ tasks: { tasks: Task[] } }>) {
    this.store.select(state => state.tasks.tasks).subscribe(tasks => {
      this.tasks = tasks || [];
      this.groupTasksByStatus();
    });
  }

  ngOnInit() {
    this.store.dispatch(TasksActions.loadTasks());
  }

  groupTasksByStatus() {
    this.todoTasks = this.tasks.filter(t => t.status === 'TODO');
    this.inProgressTasks = this.tasks.filter(t => t.status === 'IN_PROGRESS');
    this.doneTasks = this.tasks.filter(t => t.status === 'DONE');
  }

  drop(event: CdkDragDrop<Task[]>, targetStatus: string) {
    const task: Task = event.item.data;
    if (task.status !== targetStatus) {
      this.store.dispatch(TasksActions.updateTaskStatus({ id: task.id, status: targetStatus }));
    }
  }
}
