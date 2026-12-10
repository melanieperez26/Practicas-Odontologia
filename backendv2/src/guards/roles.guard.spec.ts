import { ExecutionContext } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { RoleEnum } from '../common/enums/roles.enum';
jest.mock('../modules/Pacientes/pacientes.service', () => ({
  PacientesService: class PacientesService {},
}));
jest.mock('../modules/CIE10/cie10.service', () => ({
  Cie10Service: class Cie10Service {},
}));
import { PacientesController } from '../modules/Pacientes/pacientes.controller';
import { Cie10Controller } from '../modules/CIE10/cie10.controller';

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  const contextFor = (method: string, roleName?: string): ExecutionContext => {
    const handler = (PacientesController.prototype as any)[method];

    return {
      getHandler: () => handler,
      getClass: () => PacientesController,
      switchToHttp: () => ({
        getRequest: () => roleName ? { user: { role: { nombre: roleName } } } : { user: {} },
      }),
    } as unknown as ExecutionContext;
  };

  it.each([RoleEnum.ADMIN, RoleEnum.PROFESOR, RoleEnum.ESTUDIANTE])(
    'allows %s to create and consult patients',
    (role) => {
      expect(guard.canActivate(contextFor('create', role))).toBe(true);
      expect(guard.canActivate(contextFor('findAll', role))).toBe(true);
      expect(guard.canActivate(contextFor('findOne', role))).toBe(true);
      expect(guard.canActivate(contextFor('getHistorialCompleto', role))).toBe(true);
    },
  );

  it('denies Secretary from every patient endpoint', () => {
    for (const method of ['create', 'findAll', 'findOne', 'getHistorialCompleto', 'update', 'remove', 'activate']) {
      expect(guard.canActivate(contextFor(method, RoleEnum.SECRETARIO))).toBe(false);
    }
  });

  it('allows only the administrator to update, deactivate, or reactivate patients', () => {
    for (const method of ['update', 'remove', 'activate']) {
      expect(guard.canActivate(contextFor(method, RoleEnum.ADMIN))).toBe(true);
      expect(guard.canActivate(contextFor(method, RoleEnum.PROFESOR))).toBe(false);
      expect(guard.canActivate(contextFor(method, RoleEnum.ESTUDIANTE))).toBe(false);
    }
  });

  it('denies a request without an authenticated role', () => {
    expect(guard.canActivate(contextFor('findAll'))).toBe(false);
  });

  it('registers JWT authentication and role authorization on the controller', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, PacientesController) as Function[];

    expect(guards).toContain(JwtAuthGuard);
    expect(guards).toContain(RolesGuard);
  });

  it('allows only administrators to change CIE10 entries', () => {
    const contextForCie10 = (method: string, roleName: string): ExecutionContext => ({
      getHandler: () => (Cie10Controller.prototype as any)[method],
      getClass: () => Cie10Controller,
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: { nombre: roleName } } }),
      }),
    }) as unknown as ExecutionContext;

    for (const method of ['create', 'update', 'remove', 'importExcel']) {
      expect(guard.canActivate(contextForCie10(method, RoleEnum.ADMIN))).toBe(true);
      expect(guard.canActivate(contextForCie10(method, RoleEnum.PROFESOR))).toBe(false);
      expect(guard.canActivate(contextForCie10(method, RoleEnum.ESTUDIANTE))).toBe(false);
    }

    expect(guard.canActivate(contextForCie10('findAll', RoleEnum.SECRETARIO))).toBe(true);
  });
});
