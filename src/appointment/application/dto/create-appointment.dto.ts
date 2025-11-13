import { ApiProperty } from '@nestjs/swagger';
import { CountryCode } from '../../domain/entities/appointment.entity';
import { IsString, IsNumber, IsIn, Matches, Min } from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({
    description: 'Código del asegurado de 5 dígitos (puede tener ceros por delante)',
    example: '00123',
    pattern: '^\\d{5}$',
    minLength: 5,
    maxLength: 5
  })
  @IsString()
  @Matches(/^\d{5}$/, { message: 'insuredId debe ser un código de 5 dígitos' })
  insuredId!: string;

  @ApiProperty({
    description: 'Identificador del espacio para agendar una cita (centro médico, especialidad, médico, fecha y hora)',
    example: 100,
    minimum: 1
  })
  @IsNumber()
  @Min(1)
  scheduleId!: number;

  @ApiProperty({
    description: 'Identificador de país',
    example: 'PE',
    enum: ['PE', 'CL']
  })
  @IsString()
  @IsIn(['PE', 'CL'], { message: 'countryISO debe ser PE o CL' })
  countryISO!: CountryCode; 
}