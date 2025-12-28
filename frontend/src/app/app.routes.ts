import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ClientsComponent } from './components/clients/clients.component';
import { ClientFormComponent } from './components/clients/client-form/client-form.component';
import { ClientDetailsComponent } from './components/clients/client-details/client-details.component';
import { ComptesComponent } from './components/comptes/comptes.component';
import { CompteFormComponent } from './components/comptes/compte-form/compte-form.component';
import { OperationsComponent } from './components/operations/operations.component';
import { OperationFormComponent } from './components/operations/operation-form/operation-form.component';
import { HistoriqueComponent } from './components/historique/historique.component';
import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { UsersComponent } from './components/users/users.component';
import { UserFormComponent } from './components/users/user-form/user-form.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { employeGuard } from './guards/employe.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'clients', 
    component: ClientsComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'clients/new', 
    component: ClientFormComponent,
    canActivate: [authGuard, employeGuard]
  },
  { 
    path: 'clients/:id', 
    component: ClientDetailsComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'clients/edit/:id', 
    component: ClientFormComponent,
    canActivate: [authGuard, employeGuard]
  },
  { 
    path: 'comptes', 
    component: ComptesComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'comptes/new/:type', 
    component: CompteFormComponent,
    canActivate: [authGuard, employeGuard]
  },
  { 
    path: 'operations/:id', 
    component: OperationsComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'operations/:id/:type', 
    component: OperationFormComponent,
    canActivate: [authGuard, employeGuard]
  },
  { 
    path: 'historique/:id', 
    component: HistoriqueComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'change-password', 
    component: ChangePasswordComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'users', 
    component: UsersComponent,
    canActivate: [authGuard, adminGuard]
  },
  { 
    path: 'users/new', 
    component: UserFormComponent,
    canActivate: [authGuard, adminGuard]
  },
  { 
    path: 'users/edit/:id', 
    component: UserFormComponent,
    canActivate: [authGuard, adminGuard]
  },
  { path: '**', redirectTo: '/dashboard' }
];

