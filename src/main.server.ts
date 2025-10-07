import 'zone.js/node';  // ✅ Must be first import in SSR
import { bootstrapApplication, type BootstrapContext } from '@angular/platform-browser';
import { AppComponent } from './app/app';

export function bootstrap(context: BootstrapContext) {
  return bootstrapApplication(AppComponent, { providers: [] }, context);
}

export default bootstrap;
