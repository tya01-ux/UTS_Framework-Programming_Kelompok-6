import { Module } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { PermissionsController } from './permissions.controller';
import { RolePermission } from './entities/role-permisssions.entity';
import { Permission } from './entities/permissions.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Permission, RolePermission])],
  providers: [PermissionsService],
  controllers: [PermissionsController],
  exports: [TypeOrmModule]
})
export class PermissionsModule {}
