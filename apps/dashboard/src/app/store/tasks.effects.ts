// apps/dashboard/src/app/store/tasks.effects.ts
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { TasksService } from '../services/tasks.service';
import * as TasksActions from './tasks.actions';
import { catchError, map, mergeMap, of } from 'rxjs';

@Injectable()
export class TasksEffects {
  constructor(private actions$: Actions, private tasksService: TasksService) {}

  loadTasks$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(TasksActions.loadTasks),
      mergeMap(() =>
        this.tasksService.getTasks().pipe(
          map(tasks => TasksActions.loadTasksSuccess({ tasks })),
          catchError(error => of(TasksActions.loadTasksFailure({ error })))
        )
      )
    );
  });

  addTask$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(TasksActions.addTask),
      mergeMap(action =>
        this.tasksService.createTask(action.task).pipe(
          map(newTask => TasksActions.addTaskSuccess({ task: newTask })),
          catchError(error => of(TasksActions.addTaskFailure({ error })))
        )
      )
    );
  });

  updateTask$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(TasksActions.updateTask),
      mergeMap(action =>
        this.tasksService.updateTask(action.id, action.changes).pipe(
          map(updatedTask => TasksActions.updateTaskSuccess({ task: updatedTask })),
          catchError(error => of(TasksActions.updateTaskFailure({ error })))
        )
      )
    );
  });

  updateTaskStatus$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(TasksActions.updateTaskStatus),
      mergeMap(action =>
        this.tasksService.updateTask(action.id, { status: action.status }).pipe(
          map(updatedTask => TasksActions.updateTaskStatusSuccess({ task: updatedTask })),
          catchError(error => of(TasksActions.updateTaskStatusFailure({ error })))
        )
      )
    );
  });

  deleteTask$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(TasksActions.deleteTask),
      mergeMap(action =>
        this.tasksService.deleteTask(action.id).pipe(
          map(() => TasksActions.deleteTaskSuccess({ id: action.id })),
          catchError(error => of(TasksActions.deleteTaskFailure({ error })))
        )
      )
    );
  });
}
