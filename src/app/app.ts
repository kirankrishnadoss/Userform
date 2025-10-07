import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {  UserForm } from "./components/user-form/user-form";
import { RouterOutlet } from '@angular/router';
import { SuccessPageComponent } from './components/success-page/success-page';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, UserForm, SuccessPageComponent],
  templateUrl: './app.html',  
  // styleUrls: ['./app.css'] 
})
export class AppComponent {
  
  // Define any properties or methods needed for the app component
}
