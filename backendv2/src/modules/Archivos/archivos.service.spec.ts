import { BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { ArchivosService } from './archivos.service';
import { CreateArchivoDto } from './dto';

describe('ArchivosService upload validation', () => {
  const service = new ArchivosService({} as PrismaService);
  const dto: CreateArchivoDto = {
    entidadTipo: 'PACIENTE',
    entidadId: 1,
  };

  it('rejects a file whose content does not match its declared type', async () => {
    const file = {
      originalname: 'informe.pdf',
      mimetype: 'application/pdf',
      buffer: Buffer.from('not a PDF'),
    } as Express.Multer.File;

    await expect(service.upload(1, dto, file)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects a valid signature with a mismatched extension', async () => {
    const file = {
      originalname: 'informe.txt',
      mimetype: 'application/pdf',
      buffer: Buffer.from('%PDF-1.7'),
    } as Express.Multer.File;

    await expect(service.upload(1, dto, file)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
