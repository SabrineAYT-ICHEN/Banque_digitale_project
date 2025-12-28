import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { RoleService } from '../services/role.service';

export const employeGuard: CanActivateFn = (route, state) => {
  const roleService = inject(RoleService);
  const router = inject(Router);

  if (roleService.isEmploye()) {
    return true;
  }

  router.navigate(['/dashboard']);
  return false;
};


