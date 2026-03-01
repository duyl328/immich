import { Injectable } from '@nestjs/common';
import { AuthDto } from 'src/dtos/auth.dto';
import { CullingStatisticsResponseDto } from 'src/dtos/culling.dto';
import { BaseService } from 'src/services/base.service';

@Injectable()
export class CullingService extends BaseService {
  async getStatistics(auth: AuthDto): Promise<CullingStatisticsResponseDto> {
    const userIds = [auth.user.id];

    const [unrated, r1, r2, r3, r4, r5] = await Promise.all([
      this.searchRepository.searchStatistics({ userIds, rating: null }),
      this.searchRepository.searchStatistics({ userIds, rating: 1 }),
      this.searchRepository.searchStatistics({ userIds, rating: 2 }),
      this.searchRepository.searchStatistics({ userIds, rating: 3 }),
      this.searchRepository.searchStatistics({ userIds, rating: 4 }),
      this.searchRepository.searchStatistics({ userIds, rating: 5 }),
    ]);

    return {
      unrated: unrated.total,
      byRating: {
        1: r1.total,
        2: r2.total,
        3: r3.total,
        4: r4.total,
        5: r5.total,
      },
    };
  }
}
