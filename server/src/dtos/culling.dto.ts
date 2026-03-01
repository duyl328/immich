import { ApiProperty } from '@nestjs/swagger';

class RatingCountDto {
  @ApiProperty({ type: 'integer' })
  1!: number;

  @ApiProperty({ type: 'integer' })
  2!: number;

  @ApiProperty({ type: 'integer' })
  3!: number;

  @ApiProperty({ type: 'integer' })
  4!: number;

  @ApiProperty({ type: 'integer' })
  5!: number;
}

export class CullingStatisticsResponseDto {
  @ApiProperty({ type: 'integer', description: 'Number of timeline assets with no rating' })
  unrated!: number;

  @ApiProperty({ description: 'Count of timeline assets per star rating (1–5)' })
  byRating!: RatingCountDto;
}
