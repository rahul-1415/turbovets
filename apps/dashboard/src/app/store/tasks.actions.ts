// apps/dashboard/src/app/store/tasks.actions.ts
import { createAction, props } from '@ngrx/store';
import { Task } from '../models/task.model';

// Load all tasks
export const loadTasks = createAction('[Tasks] Load Tasks');
export const loadTasksSuccess = createAction('[Tasks] Load Tasks Success', props<{ tasks: Task[] }>());
export const loadTasksFailure = createAction('[Tasks] Load Tasks Failure', props<{ error: any }>());

// Add new task
export const addTask = createAction('[Tasks] Add Task', props<{ task: Partial<Task> }>());
export const addTaskSuccess = createAction('[Tasks] Add Task Success', props<{ task: Task }>());
export const addTaskFailure = createAction('[Tasks] Add Task Failure', props<{ error: any }>());

// Update task (edit)
export const updateTask = createAction('[Tasks] Update Task', props<{ id: number, changes: Partial<Task> }>());
export const updateTaskSuccess = createAction('[Tasks] Update Task Success', props<{ task: Task }>());
export const updateTaskFailure = createAction('[Tasks] Update Task Failure', props<{ error: any }>());

// Update task status (e.g., via drag-and-drop or mark complete)
export const updateTaskStatus = createAction('[Tasks] Update Task Status', props<{ id: number, status: string }>());
export const updateTaskStatusSuccess = createAction('[Tasks] Update Task Status Success', props<{ task: Task }>());
export const updateTaskStatusFailure = createAction('[Tasks] Update Task Status Failure', props<{ error: any }>());

// Delete task
export const deleteTask = createAction('[Tasks] Delete Task', props<{ id: number }>());
export const deleteTaskSuccess = createAction('[Tasks] Delete Task Success', props<{ id: number }>());
export const deleteTaskFailure = createAction('[Tasks] Delete Task Failure', props<{ error: any }>());
