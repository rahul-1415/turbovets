// apps/dashboard/src/app/components/task-form.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import * as TasksActions from '../store/tasks.actions';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Task } from '../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  templateUrl: './task-form.component.html',
  imports: [CommonModule, FormsModule, RouterModule],
})
export class TaskFormComponent implements OnInit {
  editMode = false;
  taskId: number | null = null;
  taskData: Partial<Task> = {
    title: '',
    description: '',
    status: 'TODO',
    category: 'General'
  };

  constructor(private store: Store<{ tasks: { tasks: Task[] } }>,
              private route: ActivatedRoute,
              private router: Router) {}

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.editMode = true;
      this.taskId = +idParam;
      this.store.select(state => state.tasks.tasks)
        .subscribe(tasks => {
          const task = tasks.find(t => t.id === this.taskId);
          if (task) {
            this.taskData = {
              title: task.title,
              description: task.description,
              status: task.status,
              category: task.category || 'General'
            };
          }
        });
    }
  }

  submit() {
    if (!this.taskData.title || !this.taskData.status) return;
    if (this.editMode && this.taskId) {
      this.store.dispatch(TasksActions.updateTask({
        id: this.taskId,
        changes: {
          title: this.taskData.title,
          description: this.taskData.description,
          status: this.taskData.status!,
          category: this.taskData.category
        }
      }));
    } else {
      this.store.dispatch(TasksActions.addTask({
        task: {
          title: this.taskData.title,
          description: this.taskData.description,
          status: this.taskData.status!,
          category: this.taskData.category
        }
      }));
    }
    this.router.navigate(['/']);
  }
}
