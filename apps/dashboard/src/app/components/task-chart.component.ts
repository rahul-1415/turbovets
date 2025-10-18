// task-chart.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { Task } from '../models/task.model';

@Component({
  selector: 'app-task-chart',
  standalone: true,
  imports: [CommonModule, NgChartsModule],
  template: `
    <canvas
      baseChart
      [data]="barChartData"
      [options]="barChartOptions"
      [type]="barChartType">
    </canvas>
  `
})
export class TaskChartComponent {
  @Input() tasks: Task[] = [];

  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true
  };
  public barChartType: ChartType = 'bar';
  public barChartData = {
    labels: ['TODO', 'IN_PROGRESS', 'DONE'],
    datasets: [
      { data: [0, 0, 0], label: 'Tasks' }
    ]
  };

  ngOnChanges() {
    const counts = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
    this.tasks.forEach(t => counts[t.status as keyof typeof counts]++);
    this.barChartData.datasets[0].data = [
      counts.TODO,
      counts.IN_PROGRESS,
      counts.DONE
    ];
  }
}
