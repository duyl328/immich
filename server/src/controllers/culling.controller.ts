import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Endpoint, HistoryBuilder } from 'src/decorators';
import { AuthDto } from 'src/dtos/auth.dto';
import { CullingStatisticsResponseDto } from 'src/dtos/culling.dto';
import { ApiTag, Permission } from 'src/enum';
import { Auth, Authenticated } from 'src/middleware/auth.guard';
import { CullingService } from 'src/services/culling.service';

@ApiTags(ApiTag.Culling)
@Controller('culling')
export class CullingController {
  constructor(private service: CullingService) {}

  @Get('statistics')
  @Authenticated({ permission: Permission.AssetStatistics })
  @Endpoint({
    summary: 'Get culling statistics',
    description: 'Returns counts of timeline assets grouped by star rating (1–5) and unrated.',
    history: new HistoryBuilder().added('v1'),
  })
  getCullingStatistics(@Auth() auth: AuthDto): Promise<CullingStatisticsResponseDto> {
    return this.service.getStatistics(auth);
  }
}
