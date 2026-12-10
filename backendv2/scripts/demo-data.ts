import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'
import { RoleEnum } from '../src/common/enums/roles.enum'

const prisma = new PrismaClient()
const cuentas = [
  { rol: RoleEnum.ADMIN, usuario: 'admin', nombre: 'Admin', documento: '9000000001' },
  { rol: RoleEnum.PROFESOR, usuario: 'profesor', nombre: 'Profesor', documento: '9000000002' },
  { rol: RoleEnum.ESTUDIANTE, usuario: 'estudiante', nombre: 'Estudiante', documento: '9000000003' },
  { rol: RoleEnum.SECRETARIO, usuario: 'secretario', nombre: 'Secretario', documento: '9000000004' },
]

async function main() {
  const passwordDemo = process.env.DEMO_PASSWORD
  if (!passwordDemo || passwordDemo.length < 8) {
    throw new Error('Configure DEMO_PASSWORD con al menos 8 caracteres')
  }

  const password = await bcrypt.hash(passwordDemo, 12)
  const nacimiento = new Date('1995-01-01')

  await prisma.$transaction(async (tx) => {
    const ids = new Map<RoleEnum, number>()
    for (const cuenta of cuentas) {
      const role = await tx.role.upsert({
        where: { nombre: cuenta.rol },
        update: {},
        create: { nombre: cuenta.rol },
      })
      const email = `demo.${cuenta.usuario}@odontologia.local`
      const usuario = await tx.usuario.upsert({
        where: { email },
        update: { activo: true, password, roleId: role.id },
        create: {
          nombre: cuenta.nombre,
          apellido: 'Demo',
          email,
          fechaNacimiento: nacimiento,
          password,
          tipoDocumento: 'CEDULA',
          numeroDocumento: cuenta.documento,
          roleId: role.id,
        },
      })
      ids.set(cuenta.rol, usuario.id)
    }

    const profesorId = ids.get(RoleEnum.PROFESOR)!
    const estudianteId = ids.get(RoleEnum.ESTUDIANTE)!
    const especialidad = await tx.especialidad.upsert({
      where: { nombre: 'Odontología general demo' },
      update: {},
      create: { nombre: 'Odontología general demo', descripcion: 'Especialidad de demostración' },
    })
    const asignacion = { usuarioId: profesorId, especialidadId: especialidad.id }
    if (!await tx.usuarioEspecialidad.findFirst({ where: asignacion })) {
      await tx.usuarioEspecialidad.create({ data: asignacion })
    }

    const pais = await tx.pais.upsert({
      where: { nombre: 'Ecuador (demo)' }, update: {}, create: { nombre: 'Ecuador (demo)' },
    })
    const provincia = await tx.provincia.upsert({
      where: { nombre: 'Provincia Demo' }, update: {},
      create: { nombre: 'Provincia Demo', paisId: pais.id },
    })
    const canton = await tx.canton.upsert({
      where: { nombre: 'Cantón Demo' }, update: {},
      create: { nombre: 'Cantón Demo', provinciaId: provincia.id },
    })
    const parroquia = await tx.parroquia.upsert({
      where: { nombre: 'Parroquia Demo' }, update: {},
      create: { nombre: 'Parroquia Demo', cantonId: canton.id },
    })
    await tx.paciente.upsert({
      where: { numeroDocumento: 'DEMO-ODONTO-001' },
      update: {},
      create: {
        nombre: 'Paciente', apellido: 'Demostración', fechaNacimiento: nacimiento,
        numeroDocumento: 'DEMO-ODONTO-001', tipoDocumento: 'PASAPORTE',
        parroquia: { connect: { id: parroquia.id } },
        registradoPor: { connect: { id: estudianteId } },
      },
    })
  })

  console.log('Datos demo creados o actualizados.')
  for (const cuenta of cuentas) console.log(`${cuenta.rol}: demo.${cuenta.usuario}@odontologia.local`)
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : 'No se pudo preparar datos demo')
    process.exitCode = 1
  })
  .finally(async () => prisma.$disconnect())
