
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from 'typeorm';

import { RolePermission } from './role-permisssions.entity';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  action: string;

  @Column({ length: 100 })
  subject: string;

  @Column({ type: 'json', nullable: true })
conditions: Record<string, any> | null;

  @Column({ default: false })
  inverted: boolean;

  @Column({ nullable: true })
  description: string;

  @OneToMany(
    () => RolePermission,
    (rolePermission) => rolePermission.permission,
  )
  rolePermissions: RolePermission[];
}
