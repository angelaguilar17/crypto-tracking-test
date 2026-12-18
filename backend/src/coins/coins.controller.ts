import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CoinsService } from './coins.services.js';

@ApiTags('Monedas') // agrupa estos endpoints en Swagger
@Controller('coins') // Todas las rutas inician con /coins
export class CoinsController {
    constructor(private readonly coinsService: CoinsService) {}

    @Get()                  // GET /coins
    @ApiOperation({ summary: 'Lista las monedas sincronizadas con CoinGecko' })
    findAll() {
        return this.coinsService.findAll();
    }

    @Get(':id')             // GET /coins/1
    @ApiOperation({ summary: 'Obtiene el detalle de una moneda' })
    @ApiNotFoundResponse ({ description: 'La moneda no existe' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.coinsService.findOne(id);
    }

    @Get(':id/history')         // GET /coins/1/history
    @ApiOperation({ summary: 'Obtiene el historial de precios de los ultimos 7 dias' })
    @ApiNotFoundResponse ({ description: 'La moneda no existe.' })
    findHistory(@Param('id', ParseIntPipe) id: number) {
        return this.coinsService.findHistory(id);
    }
}