# 🏥 Sistema de Agendamiento de Citas Médicas - RIMAC

Sistema serverless para la gestión de agendamiento de citas médicas para asegurados de RIMAC en Perú y Chile, implementado con **NestJS**, **AWS Lambda**, y **Arquitectura Hexagonal**.

## 📋 Tabla de Contenidos

- [Descripción](#descripción)
- [Arquitectura](#arquitectura)
- [Requisitos Técnicos](#requisitos-técnicos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Despliegue](#despliegue)
- [Endpoints API](#endpoints-api)
- [Pruebas](#pruebas)
- [Flujo del Sistema](#flujo-del-sistema)
- [Arquitectura Hexagonal](#arquitectura-hexagonal)
- [Patrones de Diseño](#patrones-de-diseño)

---

## 📖 Descripción

Sistema backend que permite a los asegurados de RIMAC agendar citas médicas. El sistema procesa las solicitudes de manera asíncrona, diferenciando el procesamiento por país (Perú y Chile) y mantiene el estado de cada agendamiento.

### Características Principales

- ✅ Agendamiento de citas médicas
- ✅ Procesamiento diferenciado por país
- ✅ Seguimiento de estado de agendamientos
- ✅ Arquitectura serverless escalable
- ✅ Arquitectura hexagonal (Clean Architecture)
- ✅ Documentación OpenAPI/Swagger
- ✅ Pruebas unitarias

---

## 🏗️ Arquitectura

### Servicios AWS Utilizados

- **API Gateway (HTTP API)**: Punto de entrada para las peticiones HTTP
- **AWS Lambda**: 4 funciones serverless
  - `apiLambda`: Gestión de endpoints REST
  - `appointmentPe`: Procesamiento de citas para Perú
  - `appointmentCl`: Procesamiento de citas para Chile
  - `appointmentStatusUpdate`: Actualización de estados
- **DynamoDB**: Almacenamiento de citas con estado
- **SNS**: Tópicos por país (PE/CL)
- **SQS**: Colas de mensajes para procesamiento asíncrono
- **EventBridge**: Orquestación de eventos
- **CloudWatch Logs**: Monitoreo y logging

### Diagrama de Flujo

```
┌─────────────┐
│   Cliente   │
└──────┬──────┘
       │
       │ POST /appointments
       ▼
┌─────────────────┐
│  API Gateway    │
└────────┬────────┘
         │
         ▼
┌─────────────────────┐
│   Lambda: API       │
│  1. Guarda DynamoDB │
│  2. Publica SNS     │
└──────┬──────────────┘
       │
       ▼
┌──────────────────────┐
│   SNS (PE / CL)      │
└─┬──────────────────┬─┘
  │                  │
  ▼                  ▼
┌────────┐        ┌────────┐
│ SQS_PE │        │ SQS_CL │
└────┬───┘        └───┬────┘
     │                │
     ▼                ▼
┌─────────────┐  ┌─────────────┐
│ Lambda PE   │  │ Lambda CL   │
│ Guarda RDS  │  │ Guarda RDS  │
└──────┬──────┘  └──────┬──────┘
       │                │
       └────────┬───────┘
                ▼
       ┌────────────────┐
       │  EventBridge   │
       └────────┬───────┘
                │
                ▼
       ┌────────────────┐
       │ SQS_CONFIRMATION│
       └────────┬───────┘
                │
                ▼
       ┌───────────────────┐
       │ Lambda: Update    │
       │ Actualiza DynamoDB│
       └───────────────────┘
```

---

## 🔧 Requisitos Técnicos

### Versiones

- **Node.js**: >= 18.x
- **npm**: >= 9.x
- **Serverless Framework**: >= 3.x
- **AWS CLI**: >= 2.x (configurado con credenciales)

### Dependencias Principales

```json
{
  "@nestjs/core": "^11.0.1",
  "@nestjs/platform-express": "^11.0.1",
  "@nestjs/swagger": "^11.2.1",
  "@aws-sdk/client-dynamodb": "^3.930.0",
  "@aws-sdk/client-sns": "^3.930.0",
  "@aws-sdk/client-eventbridge": "^3.930.0",
  "@vendia/serverless-express": "^4.12.6",
  "serverless-esbuild": "^1.55.1",
  "class-validator": "latest",
  "class-transformer": "latest"
}
```

---

## 📦 Instalación

### 1. Clonar el Repositorio

```bash
git clone <repository-url>
cd reto-rimac
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Instalar Serverless Framework (si no está instalado)

```bash
npm install -g serverless
```

---

## ⚙️ Configuración

### Variables de Entorno

El archivo `serverless.yml` contiene la configuración de las variables de entorno:

```yaml
environment:
  TABLE_APPOINTMENTS: RimacAppointmentsTable
  TOPIC_PE: arn:aws:sns:${self:provider.region}:${aws:accountId}:RimacTopicPE
  TOPIC_CL: arn:aws:sns:${self:provider.region}:${aws:accountId}:RimacTopicCL
  RDS_HOST: <tu-rds-endpoint>
  RDS_PORT: <puerto>
  RDS_USERNAME: <usuario>
  RDS_PASSWORD: <contraseña>
  RDS_DATABASE: <nombre-base-datos>
```

**⚠️ IMPORTANTE**: Actualiza las credenciales de RDS antes de desplegar.

### Configuración de AWS

Asegúrate de tener configuradas las credenciales de AWS:

```bash
aws configure
```

---

## 🚀 Despliegue

### Desarrollo Local

```bash
# Iniciar en modo desarrollo
npm run start:dev

# Con serverless-offline
serverless offline
```

### Despliegue a AWS

#### 1. Despliegue Completo

```bash
# Limpiar cache y desplegar
rm -rf .serverless .esbuild dist
serverless deploy --stage dev --region us-east-1
```

#### 2. Despliegue de una Función Específica

```bash
serverless deploy function -f apiLambda --stage dev
```

#### 3. Ver Logs

```bash
serverless logs -f apiLambda --stage dev --tail
```

#### 4. Eliminar el Stack

```bash
serverless remove --stage dev
```

---

## 📡 Endpoints API

### Base URL

```
https://<api-id>.execute-api.us-east-1.amazonaws.com
```

### 1. Crear Cita Médica

**Endpoint**: `POST /appointments`

**Request Body**:
```json
{
  "insuredId": "00123",
  "scheduleId": 100,
  "countryISO": "PE"
}
```

**Validaciones**:
- `insuredId`: String de 5 dígitos (puede tener ceros por delante)
- `scheduleId`: Número entero positivo mayor a 0
- `countryISO`: "PE" o "CL"

**Response Success (201)**:
```json
{
  "success": true,
  "data": {
    "id": "00123-1699564800000",
    "insuredId": "00123",
    "scheduleId": 100,
    "countryISO": "PE",
    "status": "PENDING",
    "createdAt": "2024-11-09T10:00:00.000Z"
  }
}
```

**Response Error (400)**:
```json
{
  "statusCode": 400,
  "message": [
    "insuredId debe ser un código de 5 dígitos",
    "countryISO debe ser PE o CL"
  ],
  "error": "Bad Request"
}
```

**Ejemplo con cURL**:
```bash
curl -X POST https://zlwicn95c6.execute-api.us-east-1.amazonaws.com/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "00123",
    "scheduleId": 100,
    "countryISO": "PE"
  }' | jq .
```

### 2. Obtener Citas por Asegurado

**Endpoint**: `GET /appointments/{insuredId}`

**Parámetros**:
- `insuredId`: Código del asegurado (5 dígitos)

**Response Success (200)**:
```json
{
  "success": true,
  "data": [
    {
      "id": "00123-1699564800000",
      "insuredId": "00123",
      "scheduleId": 100,
      "countryISO": "PE",
      "status": "COMPLETED",
      "createdAt": "2024-11-09T10:00:00.000Z"
    },
    {
      "id": "00123-1699651200000",
      "insuredId": "00123",
      "scheduleId": 200,
      "countryISO": "PE",
      "status": "PENDING",
      "createdAt": "2024-11-10T10:00:00.000Z"
    }
  ]
}
```

**Ejemplo con cURL**:
```bash
curl https://zlwicn95c6.execute-api.us-east-1.amazonaws.com/appointments/00123 | jq .
```

### Documentación Swagger

Accede a la documentación interactiva en desarrollo local:
```
http://localhost:3000/api-docs
```

---

## 🧪 Pruebas

### Ejecutar Tests Unitarios

```bash
npm run test
```

### Ejecutar Tests con Coverage

```bash
npm run test:cov
```

### Ejecutar Tests en Modo Watch

```bash
npm run test:watch
```

### Tests Implementados

✅ **CreateAppointmentUseCase** (`create-appointment.usecase.spec.ts`):
- Creación de cita con estado PENDING
- Guardado en repositorio
- Publicación en SNS por país
- Generación de ID único
- Manejo de errores

✅ **GetAppointmentsUseCase** (`get-appointments.usecase.spec.ts`):
- Obtención de citas por asegurado
- Manejo de resultado vacío
- Manejo de errores de base de datos
- Verificación de diferentes estados

✅ **Appointment Entity** (`appointment.entity.spec.ts`):
- Creación con todos los campos
- Estado por defecto (PENDING)
- Validación de estados
- Validación de países (PE/CL)
- Generación automática de timestamp

---

## 🔄 Flujo del Sistema

### Paso 1: Registro de Petición
1. Cliente envía petición POST a `/appointments`
2. Lambda `apiLambda` valida los datos con class-validator
3. Se crea registro en DynamoDB con estado `PENDING`
4. Se genera ID único: `{insuredId}-{timestamp}`

### Paso 2: Publicación en SNS
1. Lambda determina el país (PE o CL)
2. Publica mensaje en el SNS Topic correspondiente:
   - `countryISO === "PE"` → `RimacTopicPE`
   - `countryISO === "CL"` → `RimacTopicCL`

### Paso 3: Enrutamiento a SQS
1. SNS enruta automáticamente el mensaje al SQS del país:
   - `RimacTopicPE` → `SQS_PE`
   - `RimacTopicCL` → `SQS_CL`
2. El mensaje queda en cola para procesamiento

### Paso 4: Procesamiento por País
1. Lambda específico consume mensaje de SQS:
   - `appointmentPe` procesa mensajes de `SQS_PE`
   - `appointmentCl` procesa mensajes de `SQS_CL`
2. Guarda el registro en la base de datos MySQL (RDS) del país
3. Estado cambia implícitamente a `PROCESSING`

### Paso 5: Confirmación vía EventBridge
1. Lambda envía evento de confirmación a EventBridge:
   - Source: `appointment.pe` o `appointment.cl`
   - DetailType: `AppointmentProcessed`
2. EventBridge enruta el evento a `SQS_CONFIRMATION`

### Paso 6: Actualización de Estado
1. Lambda `appointmentStatusUpdate` consume mensaje de `SQS_CONFIRMATION`
2. Actualiza el estado en DynamoDB a `COMPLETED`
3. El asegurado puede consultar su cita con estado actualizado

---

## 🏛️ Arquitectura Hexagonal

El proyecto implementa **Clean Architecture** (Arquitectura Hexagonal) con las siguientes capas:

### Estructura de Directorios

```
src/
├── appointment/
│   ├── domain/              # Capa de Dominio (Entities, Interfaces)
│   │   ├── entities/
│   │   │   └── appointment.entity.ts
│   │   └── repositories/
│   │       └── appointment.repository.ts (Interface)
│   ├── application/         # Capa de Aplicación (Use Cases, DTOs)
│   │   ├── dto/
│   │   │   └── create-appointment.dto.ts
│   │   └── use-cases/
│   │       ├── create-appointment.usecase.ts
│   │       └── get-appointments.usecase.ts
│   └── infrastructure/      # Capa de Infraestructura (Implementaciones)
│       ├── http/
│       │   └── appointments.controller.ts
│       ├── messaging/
│       │   └── sns-appointment.publisher.ts
│       └── persistence/
│           └── dynamodb-appointment.repository.ts
├── appointment-pe/          # Módulo para Perú (misma estructura)
├── appointment-cl/          # Módulo para Chile (misma estructura)
├── shared/                  # Servicios compartidos
│   └── infrastructure/
│       └── events/
│           └── eventbridge.service.ts
└── lambdas/                 # Handlers de Lambda
    ├── api-lambda.ts
    ├── appointmentPe.ts
    ├── appointmentCl.ts
    └── appointmentStatusUpdate.ts
```

### Beneficios de la Arquitectura Hexagonal

1. **Independencia de Frameworks**: La lógica de negocio no depende de NestJS
2. **Testabilidad**: Fácil de testear con mocks
3. **Flexibilidad**: Cambiar DynamoDB por otro sistema es simple
4. **Mantenibilidad**: Código organizado y claro
5. **Escalabilidad**: Fácil agregar nuevos países o funcionalidades

### Principios SOLID Implementados

1. **Single Responsibility Principle (SRP)**
   - Cada clase tiene una única responsabilidad
   - `CreateAppointmentUseCase`: Solo crear citas
   - `DynamoDBAppointmentRepository`: Solo acceso a DynamoDB
   - `SnsAppointmentPublisher`: Solo publicar mensajes

2. **Open/Closed Principle (OCP)**
   - Interfaces permiten extensión sin modificación
   - Puedes crear `MySQLAppointmentRepository` sin cambiar use cases

3. **Liskov Substitution Principle (LSP)**
   - Implementaciones de `AppointmentRepository` son intercambiables
   - Use cases funcionan con cualquier implementación

4. **Interface Segregation Principle (ISP)**
   - `AppointmentRepository` tiene solo métodos necesarios
   - No obliga a implementar métodos innecesarios

5. **Dependency Inversion Principle (DIP)**
   - Use cases dependen de abstracciones (interfaces)
   - No dependen de implementaciones concretas
   - Inyección de dependencias vía constructores

---

## 🎨 Patrones de Diseño

### 1. Repository Pattern
**Ubicación**: `domain/repositories/`, `infrastructure/persistence/`

**Propósito**: Abstrae el acceso a datos, permitiendo cambiar la implementación sin afectar la lógica de negocio.

**Implementación**:
```typescript
// Interface (Domain Layer)
export interface AppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findByInsured(insuredId: string): Promise<Appointment[]>;
}

// Implementación DynamoDB (Infrastructure Layer)
@Injectable()
export class DynamoDBAppointmentRepository implements AppointmentRepository {
  private tableName = process.env.TABLE_APPOINTMENTS!;
  
  async save(appointment: Appointment): Promise<void> {
    await ddb.send(new PutCommand({
      TableName: this.tableName,
      Item: appointment,
    }));
  }

  async findByInsured(insuredId: string): Promise<Appointment[]> {
    const result = await ddb.send(new QueryCommand({
      TableName: this.tableName,
      KeyConditionExpression: 'insuredId = :insuredId',
      ExpressionAttributeValues: { ':insuredId': insuredId },
    }));
    return (result.Items as Appointment[]) ?? [];
  }
}
```

**Beneficio**: Si mañana necesitas cambiar a MongoDB, solo creas `MongoDBAppointmentRepository` sin tocar los use cases.

### 2. Dependency Injection (DI)
**Ubicación**: `app.module.ts`, constructores de use cases

**Propósito**: Inversión de control para desacoplar dependencias.

**Implementación**:
```typescript
@Module({
  providers: [
    // Repositorio
    DynamoDBAppointmentRepository,
    { provide: 'AppointmentRepository', useClass: DynamoDBAppointmentRepository },
    
    // Publisher
    SnsAppointmentPublisher,
    
    // Use Cases con Factory Pattern
    {
      provide: CreateAppointmentUseCase,
      useFactory: (repository: AppointmentRepository, publisher: SnsAppointmentPublisher) => {
        return new CreateAppointmentUseCase(repository, publisher);
      },
      inject: ['AppointmentRepository', SnsAppointmentPublisher]
    }
  ]
})
```

### 3. Use Case Pattern (Command Pattern)
**Ubicación**: `application/use-cases/`

**Propósito**: Encapsula la lógica de negocio en casos de uso específicos con método `execute()`.

**Implementación**:
```typescript
@Injectable()
export class CreateAppointmentUseCase {
  constructor(
    @Inject('AppointmentRepository')
    private readonly repository: AppointmentRepository,
    private readonly publisher: SnsAppointmentPublisher
  ) {}

  async execute(dto: CreateAppointmentDto): Promise<Appointment> {
    // 1. Crear entidad
    const id = `${dto.insuredId}-${Date.now()}`;
    const appointment = new Appointment(id, dto.insuredId, dto.scheduleId, dto.countryISO, 'PENDING');
    
    // 2. Guardar en repositorio
    await this.repository.save(appointment);
    
    // 3. Publicar evento
    await this.publisher.publishByCountry(appointment);
    
    return appointment;
  }
}
```

**Beneficio**: Lógica de negocio centralizada, fácil de testear y mantener.

### 4. Factory Pattern
**Ubicación**: `app.module.ts` (providers con `useFactory`)

**Propósito**: Crear instancias complejas con sus dependencias inyectadas.

**Implementación**:
```typescript
{
  provide: CreateAppointmentUseCase,
  useFactory: (repository: AppointmentRepository, publisher: SnsAppointmentPublisher) => {
    return new CreateAppointmentUseCase(repository, publisher);
  },
  inject: ['AppointmentRepository', SnsAppointmentPublisher]
}
```

### 5. Strategy Pattern (implícito en SNS routing)
**Ubicación**: `sns-appointment.publisher.ts`

**Propósito**: Seleccionar estrategia de publicación según el país.

**Implementación**:
```typescript
async publishByCountry(appointment: Appointment): Promise<void> {
  const topicArn = appointment.countryISO === 'PE' ? this.topicPe : this.topicCl;
  
  await this.client.send(new PublishCommand({
    TopicArn: topicArn,
    Message: JSON.stringify(appointment),
  }));
}
```

---

## 📊 Modelo de Datos

### DynamoDB: RimacAppointmentsTable

**Clave Primaria**:
- `insuredId` (HASH): Código del asegurado
- `id` (RANGE): ID único de la cita

**Atributos**:
```typescript
{
  id: string,              // "00123-1699564800000"
  insuredId: string,       // "00123"
  scheduleId: number,      // 100
  countryISO: "PE" | "CL", // País
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED",
  createdAt: string        // ISO 8601 timestamp
}
```

**Índices**:
- Primary Key: `insuredId` (HASH) + `id` (RANGE)
- Permite consultar todas las citas de un asegurado eficientemente

### RDS MySQL (Simulado en el código)

**Tablas por País**:
- `appointments_pe`
- `appointments_cl`

**Estructura**:
```sql
CREATE TABLE appointments_pe (
  id INT PRIMARY KEY AUTO_INCREMENT,
  insuredId VARCHAR(5) NOT NULL,
  scheduleId INT NOT NULL,
  countryISO VARCHAR(2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PROCESSING',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_insuredId (insuredId),
  INDEX idx_status (status),
  INDEX idx_createdAt (createdAt)
);
```

---

## 🛠️ Scripts Disponibles

```bash
# Desarrollo
npm run start              # Inicia aplicación
npm run start:dev         # Inicia en modo watch
npm run start:debug       # Inicia con debugger
npm run start:prod        # Modo producción

# Build
npm run build            # Compila TypeScript

# Tests
npm run test             # Tests unitarios
npm run test:watch       # Tests en modo watch
npm run test:cov         # Coverage report
npm run test:debug       # Tests con debugger
npm run test:e2e         # Tests end-to-end

# Lint & Format
npm run lint             # ESLint
npm run format           # Prettier

# Serverless
serverless deploy        # Despliega a AWS
serverless deploy function -f <name>  # Despliega una función
serverless logs -f <name> --tail      # Ver logs en tiempo real
serverless remove        # Elimina stack completo
serverless invoke -f <name> --data '{}'  # Invocar función
```

---

## 📝 Ejemplos de Uso

### 1. Crear Cita para Perú

```bash
curl -X POST https://zlwicn95c6.execute-api.us-east-1.amazonaws.com/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "00123",
    "scheduleId": 100,
    "countryISO": "PE"
  }' | jq .
```

**Respuesta**:
```json
{
  "success": true,
  "data": {
    "id": "00123-1731533920456",
    "insuredId": "00123",
    "scheduleId": 100,
    "countryISO": "PE",
    "status": "PENDING",
    "createdAt": "2024-11-13T21:38:40.456Z"
  }
}
```

### 2. Crear Cita para Chile

```bash
curl -X POST https://zlwicn95c6.execute-api.us-east-1.amazonaws.com/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "00456",
    "scheduleId": 200,
    "countryISO": "CL"
  }' | jq .
```

### 3. Consultar Todas las Citas de un Asegurado

```bash
curl https://zlwicn95c6.execute-api.us-east-1.amazonaws.com/appointments/00123 | jq .
```

**Respuesta**:
```json
{
  "success": true,
  "data": [
    {
      "id": "00123-1731533920456",
      "insuredId": "00123",
      "scheduleId": 100,
      "countryISO": "PE",
      "status": "COMPLETED",
      "createdAt": "2024-11-13T21:38:40.456Z"
    },
    {
      "id": "00123-1731534000789",
      "insuredId": "00123",
      "scheduleId": 150,
      "countryISO": "PE",
      "status": "PENDING",
      "createdAt": "2024-11-13T21:40:00.789Z"
    }
  ]
}
```

### 4. Monitorear Logs en Tiempo Real

```bash
# API Lambda
serverless logs -f apiLambda --stage dev --tail

# Lambda PE
serverless logs -f appointmentPe --stage dev --tail

# Lambda CL
serverless logs -f appointmentCl --stage dev --tail

# Lambda de Actualización
serverless logs -f appointmentStatusUpdate --stage dev --tail
```

---

## 🐛 Troubleshooting

### Problema: class-validator no instalado

**Síntoma**: Error "Cannot find module 'class-validator'"

**Solución**:
```bash
npm install class-validator class-transformer
```

### Problema: Dependencias no se inyectan en Lambda

**Síntoma**: "Cannot read properties of undefined (reading 'execute')"

**Solución**: 
1. Verificar `tsconfig.json` tenga `emitDecoratorMetadata: true`
2. Verificar `serverless.yml` tenga `minify: false` y `keepNames: true`
3. Usar `@Inject()` decorators explícitos en constructores

### Problema: Variables de entorno no se cargan

**Síntoma**: `process.env.TABLE_APPOINTMENTS` es undefined

**Solución**: Verificar que las variables estén definidas en `serverless.yml` bajo `provider.environment`

### Problema: Timeout en Lambda

**Síntoma**: Lambda termina antes de completar la operación

**Solución**: Aumentar el timeout en `serverless.yml`:
```yaml
functions:
  apiLambda:
    timeout: 30  # segundos (máximo 900)
    memorySize: 512  # MB
```

### Problema: DynamoDB Query sin resultados

**Síntoma**: `findByInsured` retorna array vacío

**Solución**:
1. Verificar que la tabla tenga datos: AWS Console → DynamoDB → Items
2. Verificar que el `insuredId` sea exactamente igual (case-sensitive)
3. Agregar logs para debugging:
```typescript
console.log('Querying for insuredId:', insuredId);
const result = await ddb.send(...);
console.log('Query result:', result);
```

### Problema: SNS no publica a SQS

**Síntoma**: Mensajes no llegan a los lambdas PE/CL

**Solución**:
1. Verificar subscripciones SNS en AWS Console
2. Verificar políticas de SQS que permitan recibir de SNS
3. Revisar CloudWatch Logs del lambda API para confirmar publicación

---

## 📚 Referencias

- [NestJS Documentation](https://docs.nestjs.com/)
- [Serverless Framework](https://www.serverless.com/framework/docs)
- [AWS Lambda](https://docs.aws.amazon.com/lambda/)
- [AWS DynamoDB](https://docs.aws.amazon.com/dynamodb/)
- [AWS SNS](https://docs.aws.amazon.com/sns/)
- [AWS SQS](https://docs.aws.amazon.com/sqs/)
- [AWS EventBridge](https://docs.aws.amazon.com/eventbridge/)
- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Domain-Driven Design](https://martinfowler.com/tags/domain%20driven%20design.html)

---

## 👥 Autor

**Proyecto**: Reto Técnico Backend RIMAC  
**Fecha**: Noviembre 2024  
**Tecnologías**: NestJS, AWS Lambda, Serverless Framework, TypeScript

---

## 📄 Licencia

Este proyecto es propiedad de RIMAC y se distribuye bajo licencia MIT para fines educativos.

---

## ✅ Checklist de Cumplimiento del Reto Técnico

### Requisitos Funcionales
- [x] Framework Serverless con TypeScript y NodeJS ✅
- [x] API Gateway, Lambdas, DynamoDB, SNS, SQS, EventBridge creados por código ✅
- [x] Lambda recibe petición y guarda en DynamoDB con estado "pending" ✅
- [x] Lambda envía información a SNS por país ✅
- [x] SNS envía a SQS correspondiente (PE/CL) ✅
- [x] Lambdas PE/CL leen SQS y guardan en RDS ✅
- [x] Lambdas PE/CL envían confirmación vía EventBridge ✅
- [x] Lambda actualiza estado a "completed" en DynamoDB ✅

### Endpoints Requeridos
- [x] POST para crear cita ✅
- [x] GET para listar citas por insuredId ✅

### Arquitectura y Patrones
- [x] Principios SOLID aplicados ✅
  - Single Responsibility ✅
  - Open/Closed ✅
  - Liskov Substitution ✅
  - Interface Segregation ✅
  - Dependency Inversion ✅
- [x] Arquitectura Hexagonal (Clean Architecture) ✅
  - Domain Layer ✅
  - Application Layer ✅
  - Infrastructure Layer ✅
- [x] Patrones de diseño implementados ✅
  - Repository Pattern ✅
  - Dependency Injection ✅
  - Use Case Pattern ✅
  - Factory Pattern ✅
  - Strategy Pattern ✅

### Documentación
- [x] Documentación OpenAPI/Swagger ✅
- [x] Documentación de uso (README completo) ✅

### Testing
- [x] Pruebas unitarias ✅
  - CreateAppointmentUseCase ✅
  - GetAppointmentsUseCase ✅
  - Appointment Entity ✅

### Validaciones
- [x] Validación de estructura de petición ✅
- [x] Validación de insuredId (5 dígitos) ✅
- [x] Validación de countryISO (PE/CL) ✅
- [x] Validación de scheduleId (número positivo) ✅

---

## 🎯 Mejoras Futuras Sugeridas

1. **Pruebas E2E**: Tests de integración completos
2. **Monitoring**: CloudWatch Dashboards y alarmas
3. **CI/CD**: GitHub Actions o AWS CodePipeline
4. **Autenticación**: AWS Cognito o API Keys
5. **Rate Limiting**: API Gateway throttling
6. **Caché**: Redis o DynamoDB DAX
7. **Validación de scheduleId**: Verificar que existe en el sistema
8. **Manejo de duplicados**: Evitar crear citas duplicadas
9. **Retry Logic**: Para fallos en publicación SNS
10. **Dead Letter Queues**: Para mensajes que fallan múltiples veces

---

**¿Necesitas ayuda?** Revisa la sección de [Troubleshooting](#-troubleshooting) o los logs de CloudWatch.
