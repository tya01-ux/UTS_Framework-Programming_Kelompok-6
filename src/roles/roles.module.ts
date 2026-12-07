import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { Role } from './entities/role.entity';
import { UserRole } from './entities/user-role.entity';
import { RolePermission } from '../permissions/entities/role-permission.entity';
import { Member } from '../members/entities/member.entity';
import { Permission } from '../permissions/entities/permission.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Role,
      UserRole,
      RolePermission,
      Member,
      Permission,
    ]),
  ],
  providers: [RolesService],
  controllers: [RolesController],
  exports: [TypeOrmModule],
})
export class RolesModule {}