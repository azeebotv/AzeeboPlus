import { Injectable, Inject, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    // Normalize user role to lowercase before comparison — the auth-service
    // stores lowercase ('admin', 'moderator') but some @Roles() decorators use
    // uppercase ('ADMIN', 'MODERATOR'). The admin guard handles this with
    // .toLowerCase(); the creator guard must do the same.
    const userRole = user?.role ? user.role.toLowerCase() : undefined;
    return user && roles.some((r) => r.toLowerCase() === userRole);
  }
}