import type { LabProgress as Progress } from '@simbook/types';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LabProgress } from './lab-progress.entity.js';

@Injectable()
export class LabsService {
  constructor(@InjectRepository(LabProgress) private readonly rows: Repository<LabProgress>) {}

  async load(learnerId: string, experimentId: string): Promise<Progress | null> {
    const row = await this.rows.findOneBy({ learnerId, experimentId });
    return row && { version: row.version, bench: row.bench as Progress['bench'], steps: row.steps };
  }

  async save(learnerId: string, experimentId: string, { version, bench, steps }: Progress): Promise<void> {
    // Một câu lệnh, nên hai lần lưu đến cùng lúc không tạo lỗi trùng khóa
    await this.rows.upsert({ learnerId, experimentId, version, bench, steps, updatedAt: new Date() }, ['learnerId', 'experimentId']);
  }
}
