// apps/dashboard/src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app/app.routes';
import { provideStore } from '@ngrx/store';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideEffects } from '@ngrx/effects';
import { importProvidersFrom } from '@angular/core';

// Required NgRx pieces
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';

import { FormsModule } from '@angular/forms';
import { NgChartsModule } from 'ng2-charts';

import { tasksReducer } from './app/store/tasks.reducer';
import { TasksEffects } from './app/store/tasks.effects';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(appRoutes),
    provideHttpClient(withInterceptorsFromDi()),
    importProvidersFrom(
      StoreModule.forRoot({ tasks: tasksReducer }),   // ✅ Use StoreModule.forRoot instead of provideStore
      EffectsModule.forRoot([TasksEffects]),          // ✅ Critical fix
      FormsModule,
      NgChartsModule
    )
  ]
});
