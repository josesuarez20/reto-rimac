import { Module } from '@nestjs/common';
import { AppointmentsController } from './appointment/infrastructure/http/appointments.controller';
import { CreateAppointmentUseCase } from './appointment/application/use-cases/create-appointment.usecase';
import { GetAppointmentsUseCase } from './appointment/application/use-cases/get-appointments.usecase';
import { SnsAppointmentPublisher } from './appointment/infrastructure/messaging/sns-appointment.publisher';
import { DynamoDBAppointmentRepository } from './appointment/infrastructure/persistence/dynamodb-appointment.repository';
import { AppointmentRepository } from './appointment/domain/repositories/appointment.repository';


@Module({
  imports: [],
  controllers: [AppointmentsController],
  providers: [
    SnsAppointmentPublisher,
    DynamoDBAppointmentRepository,
    {
      provide: 'AppointmentRepository',
      useClass: DynamoDBAppointmentRepository
    },
    {
      provide: CreateAppointmentUseCase,
      useFactory: (repository: AppointmentRepository, publisher: SnsAppointmentPublisher) => {
        return new CreateAppointmentUseCase(repository, publisher);
      },
      inject: ['AppointmentRepository', SnsAppointmentPublisher]
    },
    {
      provide: GetAppointmentsUseCase,
      useFactory: (repository: AppointmentRepository) => {
        return new GetAppointmentsUseCase(repository);
      },
      inject: ['AppointmentRepository']
    }
  ],
})
export class AppModule {}
