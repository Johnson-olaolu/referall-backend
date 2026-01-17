import { SetMetadata } from '@nestjs/common';
import { USER_ROLES } from '../../utils/constants';

export const ROLES_KEY = 'roles';
export const RequireRoles = (...roles: USER_ROLES[]) =>
  SetMetadata(ROLES_KEY, roles);
