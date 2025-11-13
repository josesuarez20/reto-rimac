import { Appointment } from './appointment.entity';

describe('Appointment Entity', () => {
  it('should create an appointment with all required fields', () => {
    // Arrange & Act
    const appointment = new Appointment(
      '00123-1234567890',
      '00123',
      100,
      'PE',
      'PENDING'
    );

    // Assert
    expect(appointment.id).toBe('00123-1234567890');
    expect(appointment.insuredId).toBe('00123');
    expect(appointment.scheduleId).toBe(100);
    expect(appointment.countryISO).toBe('PE');
    expect(appointment.status).toBe('PENDING');
    expect(appointment.createdAt).toBeDefined();
  });

  it('should default status to PENDING if not provided', () => {
    // Arrange & Act
    const appointment = new Appointment(
      '00456-1234567890',
      '00456',
      200,
      'CL'
    );

    // Assert
    expect(appointment.status).toBe('PENDING');
  });

  it('should accept different status values', () => {
    // Arrange
    const statuses: Array<'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'> = [
      'PENDING',
      'PROCESSING',
      'COMPLETED',
      'FAILED'
    ];

    statuses.forEach(status => {
      // Act
      const appointment = new Appointment(
        '00789-1',
        '00789',
        300,
        'PE',
        status
      );

      // Assert
      expect(appointment.status).toBe(status);
    });
  });

  it('should accept both PE and CL country codes', () => {
    // Act
    const appointmentPE = new Appointment('1', '00111', 100, 'PE');
    const appointmentCL = new Appointment('2', '00222', 200, 'CL');

    // Assert
    expect(appointmentPE.countryISO).toBe('PE');
    expect(appointmentCL.countryISO).toBe('CL');
  });

  it('should generate createdAt timestamp automatically', () => {
    // Arrange
    const beforeCreate = new Date().toISOString();

    // Act
    const appointment = new Appointment(
      '00333-1',
      '00333',
      400,
      'PE'
    );

    const afterCreate = new Date().toISOString();

    // Assert
    expect(appointment.createdAt).toBeDefined();
    expect(appointment.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    expect(appointment.createdAt >= beforeCreate).toBe(true);
    expect(appointment.createdAt <= afterCreate).toBe(true);
  });

  it('should allow custom createdAt timestamp', () => {
    // Arrange
    const customDate = '2024-01-15T10:30:00.000Z';

    // Act
    const appointment = new Appointment(
      '00444-1',
      '00444',
      500,
      'CL',
      'COMPLETED',
      customDate
    );

    // Assert
    expect(appointment.createdAt).toBe(customDate);
  });
});
