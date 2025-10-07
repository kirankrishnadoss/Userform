import { Routes } from '@angular/router';
import { UserForm } from './components/user-form/user-form';
import { SuccessPageComponent } from './components/success-page/success-page';
import {  ApiComponent } from './components/Api/get-api/get-api';

export const routes: Routes = [
  { path: '', component: UserForm },
  { path: 'success', component: SuccessPageComponent },
  { path:  'getapi', component: ApiComponent },
  { path: '**', redirectTo: '' }
];
