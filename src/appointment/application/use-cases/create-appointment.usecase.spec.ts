import { CreateAppointmentUseCase } from './create-appointment.usecase';
import { AppointmentRepository } from '../../domain/repositories/appointment.repository';
import { SnsAppointmentPublisher } from '../../infrastructure/messaging/sns-appointment.publisher';
import { CreateAppointmentDto } from '../dto/create-appointment.dto';
import { Appointment } from '../../domain/entities/appointment.entity';

describe('CreateAppointmentUseCase', () => {
  let useCase: CreateAppointmentUseCase;
  let mockRepository: jest.Mocked<AppointmentRepository>;
  let mockPublisher: Partial<jest.Mocked<SnsAppointmentPublisher>>;

  beforeEach(() => {
    mockRepository = {
      save: jest.fn(),
      findByInsured: jest.fn(),
    } as jest.Mocked<AppointmentRepository>;

    mockPublisher = {
      publishByCountry: jest.fn().mockResolvedValue(undefined),
    };

    useCase = new CreateAppointmentUseCase(
      mockRepository, 
      mockPublisher as unknown as SnsAppointmentPublisher
    );
  });

  describe('execute', () => {
    it('should create an appointment with PENDING status', async () => {
      // Arrange
      const dto: CreateAppointmentDto = {
        insuredId: '00123',
        scheduleId: 100,
        countryISO: 'PE',
      };

      mockRepository.save.mockResolvedValue();
      mockPublisher.publishByCountry.mockResolvedValue();

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result).toBeInstanceOf(Appointment);
      expect(result.insuredId).toBe('00123');
      expect(result.scheduleId).toBe(100);
      expect(result.countryISO).toBe('PE');
      expect(result.status).toBe('PENDING');
    });

    it('should save appointment to repository', async () => {
      // Arrange
      const dto: CreateAppointmentDto = {
        insuredId: '00456',
        scheduleId: 200,
        countryISO: 'CL',
      };

      mockRepository.save.mockResolvedValue();
      mockPublisher.publishByCountry.mockResolvedValue();

      // Act
      await useCase.execute(dto);

      // Assert
      expect(mockRepository.save).toHaveBeenCalledTimes(1);
      expect(mockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          insuredId: '00456',
          scheduleId: 200,
          countryISO: 'CL',
          status: 'PENDING',
        }),
      );
    });

    it('should publish appointment to SNS by country', async () => {
      // Arrange
      const dto: CreateAppointmentDto = {
        insuredId: '00789',
        scheduleId: 300,
        countryISO: 'PE',
      };

      mockRepository.save.mockResolvedValue();
      mockPublisher.publishByCountry.mockResolvedValue();

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(mockPublisher.publishByCountry).toHaveBeenCalledTimes(1);
      expect(mockPublisher.publishByCountry).toHaveBeenCalledWith(result);
    });

    it('should throw error if repository save fails', async () => {
      // Arrange
      const dto: CreateAppointmentDto = {
        insuredId: '00999',
        scheduleId: 400,
        countryISO: 'CL',
      };

      const error = new Error('DynamoDB connection failed');
      mockRepository.save.mockRejectedValue(error);

      // Act & Assert
      await expect(useCase.execute(dto)).rejects.toThrow('DynamoDB connection failed');
      expect(mockPublisher.publishByCountry).not.toHaveBeenCalled();
    });

    it('should generate unique appointment ID with timestamp', async () => {
      // Arrange
      const dto: CreateAppointmentDto = {
        insuredId: '00111',
        scheduleId: 500,
        countryISO: 'PE',
      };

      mockRepository.save.mockResolvedValue();
      mockPublisher.publishByCountry.mockResolvedValue();

      // Act
      const result1 = await useCase.execute(dto);
      await new Promise((resolve) => setTimeout(resolve, 10)); // Wait 10ms
      const result2 = await useCase.execute(dto);

      // Assert
      expect(result1.id).toMatch(/^00111-\d+$/);
      expect(result2.id).toMatch(/^00111-\d+$/);
      expect(result1.id).not.toBe(result2.id);
    });
  });
});
