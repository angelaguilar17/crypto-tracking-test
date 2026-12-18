import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNumber, IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';
import { AlertCondition } from '../entities/alert.entity.js';

/** Datos para crear una alerta de precio */
export class CreateItemDto {
    @ApiProperty({ example: 1, description: 'Id de la moneda a vigilar' })
    @IsInt({ message: 'coinId debe ser un número entero' })
    @IsPositive({ message: 'coinId debe ser mayor que 0' })
    coinId!: number;

    @ApiProperty({ enum: AlertCondition, example: AlertCondition.ABOVE, description: 'above = sube por encima, below = baja por debajo' })
    @IsEnum(AlertCondition, { message: 'condicion debe ser "above" o "below"' })
    condition!: AlertCondition;

    @ApiProperty({ example: 50000, description: 'Precio objetivo en USD' })
    @IsNumber({}, { message: 'targetPrice debe ser un número' })
    @IsPositive({ message: 'targetPrice debe ser mayor que 0' })
    targetPrice!: number;

    @ApiPropertyOptional({ example: 'Vender si llega a este precio', maxLength: 255 })
    @IsOptional()
    @IsString({ message: 'note debe ser texto' })
    @MaxLength(255, { message: 'note no puede superar 255 caracteres' })
    note?: string;
}