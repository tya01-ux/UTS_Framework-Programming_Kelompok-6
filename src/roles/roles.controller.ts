
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
} from '@nestjs/common';

import { RolesService } from './roles.service';
import { Role } from './entities/role.entity';

@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  // Create: Menambahkan role baru
  @Post()
  create(@Body() data: Partial<Role>) {
    return this.rolesService.create(data);
  }

  // Read: Menampilkan semua role
  @Get()
  findAll() {
    return this.rolesService.findAll();
  }

  // Read: Menampilkan detail role berdasarkan ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  // Update: Mengubah role berdasarkan ID
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() data: Partial<Role>,
  ) {
    return this.rolesService.update(id, data);
  }

  // Delete: Menghapus role berdasarkan ID
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }
}
