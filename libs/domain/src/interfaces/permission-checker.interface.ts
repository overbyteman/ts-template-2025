import { ActionContext } from '../value-objects/action-context.vo';
import { Permission } from '../value-objects/permission.vo';
import { Role } from '../value-objects/role.vo';

// Interface para verificação de permissões (ABAC)
export interface PermissionCheckResult {
  allowed: boolean;
  reason?: string;
  matchedPermissions: Permission[];
  matchedRoles: Role[];
  context: Record<string, any>;
}

export interface PermissionChecker {
  // Comportamento: verificar se uma ação é permitida
  checkPermission(context: ActionContext): Promise<PermissionCheckResult>;
  
  // Comportamento: verificar múltiplas ações
  checkMultiplePermissions(contexts: ActionContext[]): Promise<PermissionCheckResult[]>;
  
  // Comportamento: verificar permissão específica
  hasPermission(
    userId: string,
    resource: string,
    action: string,
    context?: Record<string, any>
  ): Promise<boolean>;
  
  // Comportamento: obter todas as permissões de um usuário
  getUserPermissions(userId: string): Promise<Permission[]>;
  
  // Comportamento: obter todos os roles de um usuário
  getUserRoles(userId: string): Promise<Role[]>;
  
  // Comportamento: verificar se usuário tem role específico
  hasRole(userId: string, roleName: string): Promise<boolean>;
  
  // Comportamento: verificar herança de roles
  hasInheritedRole(userId: string, roleName: string): Promise<boolean>;
}
