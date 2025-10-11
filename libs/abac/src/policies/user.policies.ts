import { AppAbility, Actions, Subjects } from '../ability.factory';

export class UserPolicies {
  static canReadUser(ability: AppAbility, userId: string): boolean {
    return ability.can('read', 'User', { id: userId });
  }

  static canUpdateUser(ability: AppAbility, userId: string): boolean {
    return ability.can('update', 'User', { id: userId });
  }

  static canDeleteUser(ability: AppAbility, userId: string): boolean {
    return ability.can('delete', 'User', { id: userId });
  }

  static canManageUsers(ability: AppAbility): boolean {
    return ability.can('manage', 'User');
  }
}
