// apps/dashboard/src/app/store/tasks.reducer.ts
import { createReducer, on } from '@ngrx/store';
import * as TasksActions from './tasks.actions';
import { Task } from '../models/task.model';

export interface TasksState {
  tasks: Task[];
  loading: boolean;
  error: any;
}

const initialState: TasksState = {
  tasks: [],
  loading: false,
  error: null,
};

export const tasksReducer = createReducer(
  initialState,
  on(TasksActions.loadTasks, (state) => ({ ...state, loading: true, error: null })),
  on(TasksActions.loadTasksSuccess, (state, { tasks }) => ({ ...state, loading: false, tasks })),
  on(TasksActions.loadTasksFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(TasksActions.addTaskSuccess, (state, { task }) => ({
    ...state,
    tasks: [...state.tasks, task]
  })),
  on(TasksActions.updateTaskSuccess, (state, { task }) => ({
    ...state,
    tasks: state.tasks.map(t => t.id === task.id ? task : t)
  })),
  on(TasksActions.updateTaskStatusSuccess, (state, { task }) => ({
    ...state,
    tasks: state.tasks.map(t => t.id === task.id ? task : t)
  })),
  on(TasksActions.deleteTaskSuccess, (state, { id }) => ({
    ...state,
    tasks: state.tasks.filter(t => t.id !== id)
  })),

  // Handle failures for add/update/delete
  on(TasksActions.addTaskFailure, (state, { error }) => ({ ...state, error })),
  on(TasksActions.updateTaskFailure, (state, { error }) => ({ ...state, error })),
  on(TasksActions.updateTaskStatusFailure, (state, { error }) => ({ ...state, error })),
  on(TasksActions.deleteTaskFailure, (state, { error }) => ({ ...state, error })),
);
