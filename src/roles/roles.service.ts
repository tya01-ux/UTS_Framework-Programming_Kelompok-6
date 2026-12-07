
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  // Create: Menambahkan role baru
  async create(data: Partial<Role>): Promise<Role> {
    const existingRole = await this.roleRepository.findOne({
      where: { name: data.name },
    });

    if (existingRole) {
      throw new ConflictException('Role sudah tersedia');
    }

    const role = this.roleRepository.create(data);
    return this.roleRepository.save(role);
  }

  // Read: Menampilkan semua role
  async findAll(): Promise<Role[]> {
    return this.roleRepository.find();
  }

  // Read: Menampilkan role berdasarkan ID
  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException('Role tidak ditemukan');
    }

    return role;
  }

  // Update: Mengubah data role
  async update(id: string, data: Partial<Role>): Promise<Role> {
    const role = await this.findOne(id);

    if (data.name && data.name !== role.name) {
      const existingRole = await this.roleRepository.findOne({
        where: { name: data.name },
      });

      if (existingRole) {
        throw new ConflictException('Nama role sudah digunakan');
      }
    }

    Object.assign(role, data);
    return this.roleRepository.save(role);
  }

  // Delete: Menghapus role
  async remove(id: string): Promise<{ message: string }> {
    const role = await this.findOne(id);

    await this.roleRepository.remove(role);

    return { message: 'Role berhasil dihapus' };
  }
}
