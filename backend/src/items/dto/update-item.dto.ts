import { PartialType } from '@nestjs/swagger';
import { CreateItemDto } from './create-item.dto.js';

/** Datos para actualizar una alerta: los mismos campos, pero todos opcionales */
export class UpdateItemDto extends PartialType(CreateItemDto) {}