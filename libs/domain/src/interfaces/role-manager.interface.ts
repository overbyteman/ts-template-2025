import { Role } from '../value-objects/role.vo';
import { Permission } from '../value-objects/permission.vo';

// Interface para gerenciamento de roles
export interface RoleManager {
  // Comportamento: criar novo role
  createRole(roleData: {
    name: string;
    permissions: Permission[];
    inherits?: string[];
    description?: string;
    isSystemRole?: boolean;
  }): Promise<Role>;
  
  // Comportamento: atualizar role existente
  updateRole(
    roleId: string,
    updates: {
      name?: string;
      permissions?: Permission[];
      inherits?: string[];
      description?: string;
    }
  ): Promise<Role>;
  
  // Comportamento: deletar role
  deleteRole(roleId: string): Promise<void>;
  
  // Comportamento: obter role por ID
  getRoleById(roleId: string): Promise<Role | null>;
  
  // Comportamento: obter role por nome
  getRoleByName(name: string): Promise<Role | null>;
  
  // Comportamento: listar todos os roles
  getAllRoles(): Promise<Role[]>;
  
  // Comportamento: adicionar permissão ao role
  addPermissionToRole(roleId: string, permission: Permission): Promise<Role>;
  
  // Comportamento: remover permissão do role
  removePermissionFromRole(roleId: string, permissionId: string): Promise<Role>;
  
  // Comportamento: atribuir role ao usuário
  assignRoleToUser(userId: string, roleId: string): Promise<void>;
  
  // Comportamento: remover role do usuário
  removeRoleFromUser(userId: string, roleId: string): Promise<void>;
  
  // Comportamento: obter roles do usuário
  getUserRoles(userId: string): Promise<Role[]>;
  
  // Comportamento: verificar herança de roles
  resolveRoleInheritance(roleId: string): Promise<Role[]>;
}
