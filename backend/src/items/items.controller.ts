import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import {
    ApiBadRequestResponse,
    ApiCreatedResponse,
    ApiNoContentResponse,
    ApiNotFoundResponse,
    ApiOperation,
    ApiTags,
} from '@nestjs/swagger';
import { ItemsService } from './items.service.js';
import { CreateItemDto } from './dto/create-item.dto.js';
import { UpdateItemDto } from './dto/update-item.dto.js';

@ApiTags('Alertas (items)')
@Controller('items')
export class ItemsController {
    constructor(private readonly itemsService: ItemsService) {}

    @Get()          // GET /items
    @ApiOperation({ summary: 'Lista todas las alertas de precio' })
    findAll() {
        return this.itemsService.findAll();
    }

    @Get(':id')         // GET /items/1
    @ApiOperation({ summary: 'Obtiene una alerta' })
    @ApiNotFoundResponse({ description: 'La alerta no existe' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.itemsService.findOne(id);
    }

    @Post()
    @ApiOperation({ summary: 'Crea una alerta de precio' })
    @ApiCreatedResponse({ description: 'Alerta creada' })
    @ApiBadRequestResponse({ description: 'Datos inválidos' })
    @ApiNotFoundResponse({ description: 'La moneda no existe' })
    create(@Body() dto: CreateItemDto) {
        return this.itemsService.create(dto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Actualiza una alerta' })
    @ApiBadRequestResponse({ description: 'Datos inválidos' })
    @ApiNotFoundResponse({ description: 'La alerta o la moneda no existe' })
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateItemDto) {
        return this.itemsService.update(id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT) // responde 204: eliminado, sin contenido
    @ApiOperation({ summary: 'Elimina una alerta' })
    @ApiNoContentResponse({ description: 'Alerta eliminada' })
    @ApiNotFoundResponse({ description: 'La alerta no existe' })
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.itemsService.remove(id);
    }
}