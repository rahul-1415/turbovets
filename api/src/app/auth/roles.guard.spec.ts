// apps/api/src/app/auth/roles.guard.spec.ts
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard, ROLES_KEY } from './roles.guard';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;
  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  function createContext(userRole: string, requiredRoles: string[] | undefined): ExecutionContext {
    const handler = {};
    if (requiredRoles) {
      // Simulate Reflector returning requiredRoles for this handler
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(requiredRoles);
    } else {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    }
    const request = { user: userRole ? { role: userRole } : undefined };
    return { switchToHttp: () => ({ getRequest: () => request }), getHandler: () => handler, getClass: () => ({}), getType: () => 'http' } as any;
  }

  it('should allow if no roles metadata is set', () => {
    const context = createContext('Viewer', undefined);
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow access when user has required role', () => {
    const context = createContext('Owner', ['Owner', 'Admin']);
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should deny access when user lacks required role', () => {
    const context = createContext('Viewer', ['Owner', 'Admin']);
    expect(() => guard.canActivate(context)).toThrow();
  });

  it('should deny access when no user is present', () => {
    const context = createContext('', ['Viewer']);
    expect(guard.canActivate(context)).toBe(false);
  });
});
