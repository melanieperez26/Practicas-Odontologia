import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, UseGuards } from '@nestjs/common'
import { PreguntasClinicasService } from './preguntas-clinicas.service'
import { CreatePreguntaDto, UpdatePreguntaDto } from './dto'
import { JwtAuthGuard } from '../../guards/jwt-auth.guard'
import { RolesGuard } from '../../guards/roles.guard'
import { Roles } from '../../common/decorators/roles.decorator'
import { RoleEnum } from '../../common/enums/roles.enum'

@Controller('preguntas-clinicas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PreguntasClinicasController {
  constructor(private readonly preguntasService: PreguntasClinicasService) {}

  @Post()
  @Roles(RoleEnum.ADMIN, RoleEnum.PROFESOR)
  create(@Body() dto: CreatePreguntaDto) {
    return this.preguntasService.create(dto)
  }

  @Get()
  findAll(
    @Query('especialidadId', new ParseIntPipe({ optional: true })) especialidadId?: number,
    @Query('tipo') tipo?: string
  ) {
    return this.preguntasService.findAll({ especialidadId, tipo })
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.preguntasService.findOne(id)
  }

  @Put(':id')
  @Roles(RoleEnum.ADMIN, RoleEnum.PROFESOR)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePreguntaDto) {
    return this.preguntasService.update(id, dto)
  }

  @Delete(':id')
  @Roles(RoleEnum.ADMIN, RoleEnum.PROFESOR)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.preguntasService.remove(id)
  }
}
