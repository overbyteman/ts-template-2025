import { AbilityBuilder, Ability } from '@casl/ability';

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

export type Actions = 'create' | 'read' | 'update' | 'delete' | 'manage';
export type Subjects = 'User' | 'Profile' | 'all';

export type AppAbility = Ability<[Actions, Subjects]>;

export function defineAbilityFor(user: User): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(Ability);

  if (user.role === 'admin') {
    can('manage', 'all');
  } else {
    // Users can read their own profile
    can('read', 'Profile', { id: user.id });
    can('update', 'Profile', { id: user.id });
    
    // Users cannot delete other users
    cannot('delete', 'User');
    
    // Users can read other users (for basic info)
    can('read', 'User');
  }

  return build();
}
