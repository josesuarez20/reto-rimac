import { GetAppointmentsUseCase } from './get-appointments.usecase';
import { AppointmentRepository } from '../../domain/repositories/appointment.repository';
import { Appointment } from '../../domain/entities/appointment.entity';

describe('GetAppointmentsUseCase', () => {
  let useCase: GetAppointmentsUseCase;
  let mockRepository: jest.Mocked<AppointmentRepository>;

  beforeEach(() => {
    mockRepository = {
      save: jest.fn(),
      findByInsured: jest.fn(),
    } as jest.Mocked<AppointmentRepository>;

    useCase = new GetAppointmentsUseCase(mockRepository);
  });

  describe('execute', () => {
    it('should return appointments for a given insured ID', async () => {
      // Arrange
      const insuredId = '00123';
      const mockAppointments: Appointment[] = [
        new Appointment('00123-1234567890', '00123', 100, 'PE', 'COMPLETED'),
        new Appointment('00123-1234567891', '00123', 200, 'PE', 'PENDING'),
      ];

      mockRepository.findByInsured.mockResolvedValue(mockAppointments);

      // Act
      const result = await useCase.execute(insuredId);

      // Assert
      expect(result).toEqual(mockAppointments);
      expect(result).toHaveLength(2);
      expect(mockRepository.findByInsured).toHaveBeenCalledWith('00123');
      expect(mockRepository.findByInsured).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no appointments found', async () => {
      // Arrange
      const insuredId = '99999';
      mockRepository.findByInsured.mockResolvedValue([]);

      // Act
      const result = await useCase.execute(insuredId);

      // Assert
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
      expect(mockRepository.findByInsured).toHaveBeenCalledWith('99999');
    });

    it('should handle repository errors', async () => {
      // Arrange
      const insuredId = '00456';
      const error = new Error('Database query failed');
      mockRepository.findByInsured.mockRejectedValue(error);

      // Act & Assert
      await expect(useCase.execute(insuredId)).rejects.toThrow('Database query failed');
    });

    it('should return appointments with different statuses', async () => {
      // Arrange
      const insuredId = '00789';
      const mockAppointments: Appointment[] = [
        new Appointment('00789-1', '00789', 100, 'PE', 'PENDING'),
        new Appointment('00789-2', '00789', 200, 'PE', 'PROCESSING'),
        new Appointment('00789-3', '00789', 300, 'CL', 'COMPLETED'),
        new Appointment('00789-4', '00789', 400, 'CL', 'FAILED'),
      ];

      mockRepository.findByInsured.mockResolvedValue(mockAppointments);

      // Act
      const result = await useCase.execute(insuredId);

      // Assert
      expect(result).toHaveLength(4);
      expect(result[0].status).toBe('PENDING');
      expect(result[1].status).toBe('PROCESSING');
      expect(result[2].status).toBe('COMPLETED');
      expect(result[3].status).toBe('FAILED');
    });
  });
});
