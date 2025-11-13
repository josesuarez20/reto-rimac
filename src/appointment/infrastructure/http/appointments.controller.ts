import { Body, Controller, Get, Inject, Param, Post, ValidationPipe } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CreateAppointmentDto } from "src/appointment/application/dto/create-appointment.dto";
import { CreateAppointmentUseCase } from "src/appointment/application/use-cases/create-appointment.usecase";
import { GetAppointmentsUseCase } from "src/appointment/application/use-cases/get-appointments.usecase";

@ApiTags('Appointments')
@Controller('appointments')
export class AppointmentsController {
    
    constructor(
        @Inject(CreateAppointmentUseCase)
        private readonly createAppointment: CreateAppointmentUseCase,
        @Inject(GetAppointmentsUseCase)
        private readonly getAppointments: GetAppointmentsUseCase,
    ) {
        console.log('AppointmentsController constructor called');
        console.log('createAppointment:', this.createAppointment);
        console.log('getAppointments:', this.getAppointments);
    }

    @Post()
    @ApiOperation({ 
        summary: 'Crear cita médica',
        description: 'Registra una nueva cita médica para un asegurado. El sistema guarda la petición en DynamoDB con estado PENDING y envía la información al SNS correspondiente según el país.'
    })
    @ApiBody({ type: CreateAppointmentDto })
    @ApiResponse({ 
        status: 201, 
        description: 'Cita médica creada exitosamente y en proceso de agendamiento',
        schema: {
            example: {
                success: true,
                data: {
                    id: '00123-1699564800000',
                    insuredId: '00123',
                    scheduleId: 100,
                    countryISO: 'PE',
                    status: 'PENDING',
                    createdAt: '2024-11-09T10:00:00.000Z'
                }
            }
        }
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Datos inválidos en la petición',
        schema: {
            example: {
                statusCode: 400,
                message: ['insuredId debe ser un código de 5 dígitos', 'countryISO debe ser PE o CL'],
                error: 'Bad Request'
            }
        }
    })
    @ApiResponse({ status: 500, description: 'Error interno del servidor' })
    async create(@Body(new ValidationPipe()) body: CreateAppointmentDto) {
        const result = await this.createAppointment.execute(body);
        return {
            success: true,
            data: result,
        };
    }

    @Get(':insuredId')
    @ApiOperation({ 
        summary: 'Obtener citas por asegurado',
        description: 'Recupera todas las citas médicas registradas para un asegurado específico, incluyendo su estado actual (PENDING, PROCESSING, COMPLETED, FAILED).'
    })
    @ApiParam({ 
        name: 'insuredId', 
        description: 'Código del asegurado (5 dígitos)',
        example: '00123',
        type: String
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Lista de citas médicas del asegurado',
        schema: {
            example: {
                success: true,
                data: [
                    {
                        id: '00123-1699564800000',
                        insuredId: '00123',
                        scheduleId: 100,
                        countryISO: 'PE',
                        status: 'COMPLETED',
                        createdAt: '2024-11-09T10:00:00.000Z'
                    },
                    {
                        id: '00123-1699651200000',
                        insuredId: '00123',
                        scheduleId: 200,
                        countryISO: 'PE',
                        status: 'PENDING',
                        createdAt: '2024-11-10T10:00:00.000Z'
                    }
                ]
            }
        }
    })
    @ApiResponse({ 
        status: 404, 
        description: 'No se encontraron citas para el asegurado' 
    })
    @ApiResponse({ 
        status: 500, 
        description: 'Error interno del servidor' 
    })
    async getByInsured(@Param('insuredId') insuredId: string) {
        const result = await this.getAppointments.execute(insuredId);
        return {
            success: true,
            data: result,
        };
    }
}