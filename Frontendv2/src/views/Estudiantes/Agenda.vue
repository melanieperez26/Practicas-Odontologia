<template>
	<section class="agenda-page">
		<header class="agenda-header">
			<div>
				<p class="eyebrow">Clínica</p>
				<h1>Agenda de citas</h1>
				<p class="subtitle">Visualiza tus citas reservadas y gestiona agendamientos.</p>
			</div>
			<button class="btn-primary" type="button" @click="openCrearModal">
				+ Agendar cita
			</button>
		</header>

		<div class="agenda-layout">
			<article class="card calendar-card">
				<div class="calendar-toolbar">
					<button class="nav-btn" type="button" @click="prevMonth">◀</button>
					<h2>{{ monthLabel }}</h2>
					<button class="nav-btn" type="button" @click="nextMonth">▶</button>
				</div>

				<div class="weekday-row">
					<span v-for="day in weekdays" :key="day">{{ day }}</span>
				</div>

				<div class="days-grid">
					<button
						v-for="day in calendarDays"
						:key="day.date"
						type="button"
						class="day-cell"
						:class="{
							muted: !day.inCurrentMonth,
							selected: day.date === selectedDate,
							today: day.isToday,
						}"
						@click="selectedDate = day.date"
					>
						<span class="day-number">{{ day.dayNumber }}</span>
						<span v-if="day.reservadasCount > 0" class="badge-reservadas">
							{{ day.reservadasCount }}
						</span>
					</button>
				</div>
			</article>

			<article class="card list-card">
				<div class="list-header">
					<h2>Citas del {{ formatHumanDate(selectedDate) }}</h2>
					<span class="count-pill">{{ citasDelDia.length }} citas</span>
				</div>

				<div v-if="isLoading" class="state-msg">Cargando citas...</div>
				<div v-else-if="citasDelDia.length === 0" class="state-msg">No hay citas para este día.</div>

				<ul v-else class="citas-list">
					<li v-for="cita in citasDelDia" :key="cita.id" class="cita-item">
						<div class="cita-main">
							<strong>{{ formatHora(cita.horainicio) }} - {{ formatHora(cita.horafin) }}</strong>
							<p>
								{{ cita.paciente.nombre }} {{ cita.paciente.apellido }} · {{ cita.especialidad.nombre }}
							</p>
							<small>Estado: {{ estadoCitaLabel[cita.estado] }}</small>
						</div>
						<div v-if="cita.estado === 'RESERVADA'" class="cita-actions">
							<button class="btn-secondary" type="button" :disabled="citaEnProceso === cita.id" @click="openReagendarModal(cita)">
								Reagendar
							</button>
							<template v-if="!esEstudiante">
								<button class="btn-secondary" type="button" :disabled="citaEnProceso !== null" @click="cambiarEstado(cita, 'CANCELADA')">Cancelar cita</button>
								<button class="btn-secondary" type="button" :disabled="citaEnProceso !== null" @click="cambiarEstado(cita, 'FINALIZADA')">Registrar asistencia</button>
								<button class="btn-secondary" type="button" :disabled="citaEnProceso !== null" @click="cambiarEstado(cita, 'NO_ASISTIO')">Registrar inasistencia</button>
							</template>
						</div>
					</li>
				</ul>
			</article>
		</div>

		<div v-if="isModalOpen" class="modal-overlay" @click="closeModal">
			<div class="modal-container" @click.stop>
				<div class="modal-header">
					<h3>{{ modalMode === 'create' ? 'Agendar cita' : 'Reagendar cita' }}</h3>
					<button class="close-btn" type="button" @click="closeModal">×</button>
				</div>

				<form class="modal-body" @submit.prevent="handleSubmit">
					<div class="form-grid">
						<div class="form-group" v-if="modalMode === 'create'">
							<label for="agenda-paciente-busqueda">Buscar paciente</label>
							<input id="agenda-paciente-busqueda" v-model.trim="busquedaPaciente" type="search"
								placeholder="Nombre o apellido" @keydown.enter.prevent="buscarPacientes" />
							<button class="btn-secondary" type="button" :disabled="busquedaPaciente.length < 2 || buscandoPacientes"
								@click="buscarPacientes">{{ buscandoPacientes ? 'Buscando…' : 'Buscar paciente' }}</button>
							<small v-if="mensajePaciente" role="status">{{ mensajePaciente }}</small>
							<label for="agenda-paciente">Paciente *</label>
							<select id="agenda-paciente" v-model.number="form.pacienteId" required>
								<option :value="0" disabled>Seleccione paciente</option>
								<option v-for="paciente in pacientes" :key="paciente.id" :value="paciente.id">
									{{ paciente.nombre }} {{ paciente.apellido }} · Ficha {{ paciente.id }}
								</option>
							</select>
						</div>

						<div class="form-group" v-if="modalMode === 'create'">
							<label>Especialidad *</label>
							<select v-model.number="form.especialidadId" required>
								<option :value="0" disabled>Seleccione especialidad</option>
								<option v-for="item in especialidades" :key="item.id" :value="item.id">
									{{ item.nombre }}
								</option>
							</select>
						</div>

						<div class="form-group" v-if="modalMode === 'create' && !esEstudiante">
							<label for="agenda-estudiante">Estudiante responsable *</label>
							<select id="agenda-estudiante" v-model.number="form.estudianteId" required>
								<option :value="0" disabled>Seleccione estudiante</option>
								<option v-for="estudiante in estudiantes" :key="estudiante.id" :value="estudiante.id">
									{{ estudiante.nombre }} {{ estudiante.apellido }}
								</option>
							</select>
						</div>

						<p v-if="modalMode === 'create' && esProfesor">Docente asignado: {{ authStore.fullName }}</p>
						<div class="form-group" v-if="modalMode === 'create' && !esProfesor">
							<label>Docente</label>
							<select v-model.number="form.docenteId">
								<option :value="0">Sin asignar</option>
								<option v-for="docente in docentes" :key="docente.id" :value="docente.id">
									{{ docente.nombre }} {{ docente.apellido }}
								</option>
							</select>
						</div>

						<div class="form-group">
							<label>Fecha *</label>
							<input v-model="form.fecha" type="date" :min="today" required />
						</div>

						<div class="form-group">
							<label>Hora inicio *</label>
							<input v-model="form.horainicio" type="time" required />
						</div>

						<div class="form-group">
							<label>Hora fin *</label>
							<input v-model="form.horafin" type="time" required />
						</div>

						<div class="form-group full-width">
							<label>Observaciones</label>
							<textarea v-model="form.observaciones" rows="3" />
						</div>
					</div>

					<p v-if="formError" class="error-text">{{ formError }}</p>

					<div class="modal-actions">
						<button class="btn-secondary" type="button" @click="closeModal">Cancelar</button>
						<button class="btn-primary" type="submit" :disabled="isSaving">
							{{ isSaving ? 'Guardando...' : modalMode === 'create' ? 'Agendar' : 'Reagendar' }}
						</button>
					</div>
				</form>
			</div>
		</div>
	</section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useToast } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import { useRouter, useRoute } from 'vue-router'
import { usuariosService, type EstudianteActivo } from '@/services/Admin/usuarios.service'
import { pacientesService } from '@/services/estudiantes/Pacientes/pacientes.service'
import { especialidadesService } from '@/services/Admin/especialidades.service'
import citasService, { type Cita } from '@/services/estudiantes/Citas/citas.service'
import type { PacienteSeleccion } from '@/types/pacientes.types'
import { getErrorMessage } from '@/utils/errorHandler'

defineOptions({ name: 'AgendaView' })
import type { Especialidad } from '@/types/especialidades.types'
import '@/assets/styles/Estudiantes/Agenda.css'

interface CalendarDay {
	date: string
	dayNumber: number
	inCurrentMonth: boolean
	reservadasCount: number
	isToday: boolean
}

const toast = useToast()
const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const esEstudiante = computed(() => authStore.hasRole('ESTUDIANTE'))
const esProfesor = computed(() => authStore.hasRole('PROFESOR'))

const isLoading = ref(false)
const isSaving = ref(false)
const citas = ref<Cita[]>([])
const pacientes = ref<PacienteSeleccion[]>([])
const estudiantes = ref<EstudianteActivo[]>([])
const busquedaPaciente = ref('')
const buscandoPacientes = ref(false)
const mensajePaciente = ref('')
const especialidades = ref<Especialidad[]>([])
const docentes = ref<Awaited<ReturnType<typeof usuariosService.listarProfesoresActivos>>>([])

const zonaAgenda = 'America/Guayaquil'
const partesDeHoy = new Intl.DateTimeFormat('en', {
	timeZone: zonaAgenda, year: 'numeric', month: '2-digit', day: '2-digit',
}).formatToParts(new Date())
const parteHoy = (tipo: Intl.DateTimeFormatPartTypes) => partesDeHoy.find((parte) => parte.type === tipo)?.value
const today = `${parteHoy('year')}-${parteHoy('month')}-${parteHoy('day')}`
const currentMonth = ref(new Date(`${today.slice(0, 7)}-01T00:00:00Z`))
const selectedDate = ref(today)
const formatoHora = new Intl.DateTimeFormat('es-EC', {
	timeZone: zonaAgenda, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const citaEnProceso = ref<number | null>(null)
const estadoCitaLabel: Record<Cita['estado'], string> = {
	DISPONIBLE: 'Disponible',
	RESERVADA: 'Reservada',
	CANCELADA: 'Cancelada',
	FINALIZADA: 'Asistió',
	NO_ASISTIO: 'No asistió',
}

const isModalOpen = ref(false)
const modalMode = ref<'create' | 'edit'>('create')
const editingCitaId = ref<number | null>(null)
const formError = ref('')

const form = ref({
	pacienteId: 0,
	estudianteId: 0,
	especialidadId: 0,
	docenteId: 0,
	fecha: today,
	horainicio: '08:00',
	horafin: '09:00',
	observaciones: '',
})

const weekdays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

const monthLabel = computed(() =>
	currentMonth.value.toLocaleDateString('es-EC', { timeZone: 'UTC', month: 'long', year: 'numeric' }),
)

const citasDelDia = computed(() =>
	citas.value.filter((cita) => cita.fecha.slice(0, 10) === selectedDate.value),
)

const calendarDays = computed<CalendarDay[]>(() => {
	const year = currentMonth.value.getUTCFullYear()
	const month = currentMonth.value.getUTCMonth()

	const firstDay = new Date(Date.UTC(year, month, 1))
	const lastDay = new Date(Date.UTC(year, month + 1, 0))
	const startWeekDay = firstDay.getUTCDay()

	const days: CalendarDay[] = []

	for (let i = startWeekDay - 1; i >= 0; i--) {
		const d = new Date(Date.UTC(year, month, -i))
		days.push(buildDay(d, false))
	}

	for (let day = 1; day <= lastDay.getUTCDate(); day++) {
		const d = new Date(Date.UTC(year, month, day))
		days.push(buildDay(d, true))
	}

	const remaining = 42 - days.length
	for (let day = 1; day <= remaining; day++) {
		const d = new Date(Date.UTC(year, month + 1, day))
		days.push(buildDay(d, false))
	}

	return days
})

const buildDay = (dateObj: Date, inCurrentMonth: boolean): CalendarDay => {
	const date = dateObj.toISOString().slice(0, 10)
	const reservadasCount = citas.value.filter(
		(cita) => cita.fecha.slice(0, 10) === date && cita.estado === 'RESERVADA',
	).length

	return {
		date,
		dayNumber: dateObj.getUTCDate(),
		inCurrentMonth,
		reservadasCount,
		isToday: date === today,
	}
}

const formatHumanDate = (date: string) =>
	new Date(`${date}T00:00:00Z`).toLocaleDateString('es-EC', {
		timeZone: 'UTC',
		weekday: 'long',
		day: '2-digit',
		month: 'long',
		year: 'numeric',
	})

const formatHora = (dateIso: string) => formatoHora.format(new Date(dateIso))

const prevMonth = () => {
	currentMonth.value = new Date(Date.UTC(currentMonth.value.getUTCFullYear(), currentMonth.value.getUTCMonth() - 1, 1))
}

const nextMonth = () => {
	currentMonth.value = new Date(Date.UTC(currentMonth.value.getUTCFullYear(), currentMonth.value.getUTCMonth() + 1, 1))
}

const resetForm = () => {
	form.value = {
		pacienteId: 0,
		estudianteId: 0,
		especialidadId: 0,
		docenteId: 0,
		fecha: selectedDate.value,
		horainicio: '08:00',
		horafin: '09:00',
		observaciones: '',
	}
	formError.value = ''
	busquedaPaciente.value = ''
	mensajePaciente.value = ''
	pacientes.value = []
}

const openCrearModal = () => {
	modalMode.value = 'create'
	editingCitaId.value = null
	resetForm()
	isModalOpen.value = true
}

const openReagendarModal = (cita: Cita) => {
	modalMode.value = 'edit'
	editingCitaId.value = cita.id
	form.value = {
		pacienteId: cita.pacienteId,
		estudianteId: cita.estudianteId,
		especialidadId: cita.especialidadId,
		docenteId: cita.docenteId || 0,
		fecha: cita.fecha.slice(0, 10),
		horainicio: formatHora(cita.horainicio),
		horafin: formatHora(cita.horafin),
		observaciones: cita.observaciones || '',
	}
	formError.value = ''
	isModalOpen.value = true
}

const closeModal = () => {
	if (isSaving.value) return
	isModalOpen.value = false
	resetForm()
}

const validarFormulario = () => {
	if (!authStore.user?.id) {
		formError.value = 'Su sesión no está activa. Vuelva a iniciar sesión.'
		return false
	}

	if (!form.value.fecha || !form.value.horainicio || !form.value.horafin) {
		formError.value = 'Fecha y horas son obligatorias.'
		return false
	}

	if (form.value.horainicio >= form.value.horafin) {
		formError.value = 'La hora de fin debe ser posterior a la hora de inicio.'
		return false
	}

	if (modalMode.value === 'create') {
		if (!esEstudiante.value && !form.value.estudianteId) {
			formError.value = 'Seleccione al estudiante responsable.'
			return false
		}
		if (!form.value.pacienteId || !form.value.especialidadId) {
			formError.value = 'Paciente y especialidad son obligatorios.'
			return false
		}
	}

	formError.value = ''
	return true
}

const loadData = async () => {
	if (!authStore.user?.id) return

	isLoading.value = true
	try {
		citas.value = await citasService.obtenerCitas()
	} catch {
		toast.error('No se pudo cargar la agenda de citas')
	} finally {
		isLoading.value = false
	}
}

const buscarPacientes = async () => {
	if (buscandoPacientes.value || busquedaPaciente.value.length < 2) return
	buscandoPacientes.value = true
	mensajePaciente.value = ''
	const formulario = form.value
	try {
		const encontrados = await pacientesService.buscarParaSeleccion(busquedaPaciente.value)
		if (!isModalOpen.value || form.value !== formulario) return
		pacientes.value = encontrados
		formulario.pacienteId = encontrados.length === 1 ? encontrados[0]!.id : 0
		if (!encontrados.length) mensajePaciente.value = 'No hay pacientes activos con ese nombre.'
	} catch (error) {
		if (form.value === formulario) mensajePaciente.value = getErrorMessage(error)
	} finally {
		buscandoPacientes.value = false
	}
}

const loadCatalogos = async () => {
	const [estudiantesResponse, especialidadesResponse, docentesResponse] = await Promise.allSettled([
		esEstudiante.value ? Promise.resolve([]) : usuariosService.listarEstudiantesActivos(),
		especialidadesService.getAll(),
		esProfesor.value ? Promise.resolve([]) : usuariosService.listarProfesoresActivos(),
	])

	if (estudiantesResponse.status === 'fulfilled') estudiantes.value = estudiantesResponse.value
	else toast.error('No se pudieron cargar los estudiantes.')

	if (especialidadesResponse.status === 'fulfilled') especialidades.value = especialidadesResponse.value
	else toast.error('No se pudieron cargar las especialidades.')

	if (docentesResponse.status === 'fulfilled') docentes.value = docentesResponse.value
	else toast.error('No se pudieron cargar los docentes.')
}

const cambiarEstado = async (cita: Cita, estado: 'CANCELADA' | 'FINALIZADA' | 'NO_ASISTIO') => {
	if (citaEnProceso.value !== null || cita.estado !== 'RESERVADA') return
	if (estado === 'CANCELADA' && !window.confirm('¿Desea cancelar esta cita?')) return

	citaEnProceso.value = cita.id
	try {
		const actualizada = await citasService.registrarEstado(cita.id, estado)
		citas.value = citas.value.map((item) => item.id === cita.id ? actualizada : item)
		toast.success(estado === 'CANCELADA' ? 'Cita cancelada' : 'Asistencia actualizada')
	} catch (error) {
		toast.error(getErrorMessage(error))
		await loadData()
	} finally {
		citaEnProceso.value = null
	}
}

const handleSubmit = async () => {
	if (isSaving.value || !validarFormulario() || !authStore.user?.id) return

	isSaving.value = true
	try {
		if (modalMode.value === 'create') {
			await citasService.crearCita({
				fecha: form.value.fecha,
				horainicio: form.value.horainicio,
				horafin: form.value.horafin,
				pacienteId: form.value.pacienteId,
				especialidadId: form.value.especialidadId,
				estudianteId: esEstudiante.value ? authStore.user.id : form.value.estudianteId,
				docenteId: form.value.docenteId || undefined,
				observaciones: form.value.observaciones || undefined,
			})
			toast.success('Cita agendada correctamente')
		} else if (editingCitaId.value) {
			await citasService.reagendarCita(editingCitaId.value, {
				fecha: form.value.fecha,
				horainicio: form.value.horainicio,
				horafin: form.value.horafin,
				observaciones: form.value.observaciones || undefined,
			})
			toast.success('Cita reagendada correctamente')
		}

		selectedDate.value = form.value.fecha
		currentMonth.value = new Date(form.value.fecha + 'T00:00:00Z')
		isModalOpen.value = false
		resetForm()
		await loadData()
	} catch (error: unknown) {
		formError.value = getErrorMessage(error)
		toast.error(formError.value)
	} finally {
		isSaving.value = false
	}
}

onMounted(async () => {
	selectedDate.value = today
	await Promise.all([loadData(), loadCatalogos()])
	const pacienteId = Number(route.query.pacienteId)
	if (!Number.isSafeInteger(pacienteId) || pacienteId <= 0) return
	await router.replace({ name: 'estudiantes-agenda' })
	openCrearModal()
	const formulario = form.value
	try {
		const paciente = await pacientesService.obtenerParaSeleccion(pacienteId)
		if (!isModalOpen.value || form.value !== formulario) return
		pacientes.value = [paciente]
		formulario.pacienteId = paciente.id
	} catch (error) {
		if (form.value === formulario) mensajePaciente.value = getErrorMessage(error)
	}
})
</script>
