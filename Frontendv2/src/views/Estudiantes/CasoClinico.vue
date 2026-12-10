<template>
	<section class="caso-clinico-page">
		<header class="page-header">
			<div class="page-title">
				<h1>Nuevo caso clinico</h1>
				<p>Completa los datos base del caso clinico antes de continuar.</p>
			</div>
			<div
				v-if="!isLoading && !loadError"
				class="case-progress"
				:class="{ 'case-progress--complete': isFormValid }"
			>
				<div class="case-progress__label">
					<span>{{ isFormValid ? 'Caso listo para guardar' : 'Progreso del caso' }}</span>
					<strong>{{ completionPercentage }}%</strong>
				</div>
				<div class="case-progress__track" aria-hidden="true">
					<div class="case-progress__bar" :style="{ width: `${completionPercentage}%` }"></div>
				</div>
				<p v-if="!isFormValid" class="case-progress__pending">Falta: {{ pendingFieldsPreview }}</p>
			</div>
			<div class="header-actions">
				<button class="btn btn-secondary" type="button" @click="goBack">Volver</button>
			</div>
		</header>

		<div v-if="isLoading" class="page-state">Cargando informacion...</div>
		<div v-else-if="loadError" class="page-state error">
			<p role="alert">{{ loadError }}</p>
			<button class="btn btn-secondary" type="button" @click="loadData">Reintentar</button>
		</div>
		<div v-else class="page-content">
			<div v-if="paciente" class="patient-card">
				<div class="patient-header">
					<div class="patient-heading">
						<div class="patient-avatar" aria-hidden="true">
							{{ paciente.nombre.charAt(0).toUpperCase()
							}}{{ paciente.apellido.charAt(0).toUpperCase() }}
						</div>
						<div>
							<div class="patient-title">Paciente seleccionado</div>
							<div class="patient-name">{{ paciente.nombre }} {{ paciente.apellido }}</div>
						</div>
					</div>
					<div class="patient-actions">
						<span class="patient-status">Paciente activo</span>
						<button class="btn btn-secondary" type="button" @click="clearPaciente">
							Cambiar paciente
						</button>
					</div>
				</div>
				<div class="patient-info">
					<div class="patient-info__item">
						<span>Documento</span><strong>{{ paciente.numeroDocumento || 'N/A' }}</strong>
					</div>
					<div class="patient-info__item">
						<span>Género</span><strong>{{ paciente.genero || 'N/A' }}</strong>
					</div>
					<div class="patient-info__item">
						<span>Teléfono</span><strong>{{ paciente.telefono || 'N/A' }}</strong>
					</div>
				</div>
			</div>

			<div v-else class="patient-search">
				<div class="patient-title">Buscar paciente</div>
				<div class="search-row">
					<input
						v-model.trim="searchTerm"
						type="text"
						placeholder="Ingrese nombre o apellido"
						@keydown.enter.prevent="handleSearch"
					/>
					<button
						class="btn btn-primary"
						type="button"
						:disabled="isSearching"
						@click="handleSearch"
					>
						{{ isSearching ? 'Buscando...' : 'Buscar' }}
					</button>
				</div>
				<div v-if="searchError" class="search-error">{{ searchError }}</div>
				<div v-else-if="hasAttemptedSearch" class="search-error">
					Debe seleccionar un paciente antes de guardar el caso clínico.
				</div>
				<div v-else-if="searchResults.length === 0" class="search-empty">
					No hay resultados. Intenta con otro nombre.
				</div>
				<ul v-else class="search-results">
					<li v-for="item in searchResults" :key="item.id" class="search-item">
						<div>
							<strong>{{ item.nombre }} {{ item.apellido }}</strong>
							<span>{{ item.numeroDocumento || 'N/A' }}</span>
						</div>
						<button class="btn btn-secondary" type="button" @click="selectPaciente(item)">
							Seleccionar
						</button>
					</li>
				</ul>
			</div>

			<form
				class="case-form"
				:class="{ 'is-saving': isSaving }"
				:aria-busy="isSaving"
				@invalid.capture="expandInvalidSection"
				@submit.prevent="handleSubmit"
			>
				<div v-if="isSaving" class="saving-overlay" role="status" aria-live="polite">
					<div class="saving-card">
						<img src="@/assets/images/LOGO-ULEAM.png" alt="Logo ULEAM" class="saving-logo" />
						<div class="saving-copy">
							<strong>Guardando caso clínico…</strong>
							<span>Espere mientras se registra la información.</span>
						</div>
						<div class="saving-bar" aria-hidden="true">
							<span></span>
						</div>
					</div>
				</div>
				<details class="case-form-section" open>
					<summary class="form-section-title">
						<span class="form-section-number">01</span
						><span class="form-section-label">Datos administrativos</span>
					</summary>
					<div class="case-form-section__content">
						<div class="form-grid">
							<div
								class="form-field"
								:class="{
									'is-invalid': touched.profesorId && form.profesorId === 0,
									'is-valid': touched.profesorId && form.profesorId > 0,
								}"
							>
								<label for="profesor"
									>Profesor asignado <span class="required-mark" aria-hidden="true">*</span></label
								>
								<p v-if="profesoresError" class="help-text error" role="alert">{{ profesoresError }}</p>
								<select
									id="profesor"
									v-model.number="form.profesorId"
									:aria-invalid="touched.profesorId && form.profesorId === 0"
									@change="handleProfesorChange"
									required
								>
									<option :value="0" disabled>Seleccione un profesor</option>
									<option
										v-for="profesor in profesoresFiltrados"
										:key="profesor.id"
										:value="profesor.id"
									>
										{{ profesor.nombre }} {{ profesor.apellido }}
									</option>
								</select>
								<small v-if="touched.profesorId && form.profesorId === 0" class="help-text error">
									Seleccione el profesor asignado al caso.
								</small>
								<small
									v-if="form.especialidadId > 0 && profesoresFiltrados.length === 0"
									class="help-text error"
								>
									No hay profesores con esta especialidad
								</small>
							</div>

							<div
								class="form-field"
								:class="{
									'is-invalid': touched.especialidadId && form.especialidadId === 0,
									'is-valid': touched.especialidadId && form.especialidadId > 0,
								}"
							>
								<label for="especialidad"
									>Especialidad <span class="required-mark" aria-hidden="true">*</span></label
								>
								<select
									id="especialidad"
									v-model.number="form.especialidadId"
									:aria-invalid="touched.especialidadId && form.especialidadId === 0"
									@change="handleEspecialidadChange"
									required
								>
									<option :value="0" disabled>Seleccione una especialidad</option>
									<option
										v-for="especialidad in especialidadesFiltradas"
										:key="especialidad.id"
										:value="especialidad.id"
									>
										{{ especialidad.nombre }}
									</option>
								</select>
								<small
									v-if="touched.especialidadId && form.especialidadId === 0"
									class="help-text error"
								>
									Seleccione la especialidad del caso.
								</small>
								<small
									v-if="form.profesorId > 0 && especialidadesFiltradas.length === 0"
									class="help-text error"
								>
									Este profesor no tiene especialidades asignadas
								</small>
							</div>

							<div class="form-field">
								<label for="estudiante">Estudiante responsable</label>
								<input id="estudiante" type="text" :value="estudianteNombre" disabled />
							</div>
						</div>
					</div>
				</details>

				<details class="case-form-section" open>
					<summary class="form-section-title">
						<span class="form-section-number">02</span
						><span class="form-section-label">Anamnesis</span>
					</summary>
					<div class="case-form-section__content">
						<div class="form-grid">
							<div
								class="form-field form-field-full"
								:class="{
									'is-invalid': touched.motivoConsulta && !form.motivoConsulta.trim(),
									'is-valid': touched.motivoConsulta && !!form.motivoConsulta.trim(),
								}"
							>
								<label for="motivo"
									>Motivo de consulta <span class="required-mark" aria-hidden="true">*</span></label
								>
								<textarea
									id="motivo"
									v-model.trim="form.motivoConsulta"
									:aria-invalid="touched.motivoConsulta && !form.motivoConsulta.trim()"
									rows="2"
									placeholder="Razón principal por la que el paciente acude a consulta"
									required
									@blur="touched.motivoConsulta = true"
								></textarea>
								<small
									v-if="touched.motivoConsulta && !form.motivoConsulta.trim()"
									class="help-text error"
								>
									Describa el motivo de consulta.
								</small>
							</div>

							<div
								class="form-field form-field-full"
								:class="{
									'is-invalid': touched.enfermedadActual && !form.enfermedadActual.trim(),
									'is-valid': touched.enfermedadActual && !!form.enfermedadActual.trim(),
								}"
							>
								<label for="enfermedad"
									>Enfermedad actual <span class="required-mark" aria-hidden="true">*</span></label
								>
								<textarea
									id="enfermedad"
									v-model.trim="form.enfermedadActual"
									:aria-invalid="touched.enfermedadActual && !form.enfermedadActual.trim()"
									rows="3"
									placeholder="Historia detallada de la enfermedad actual del paciente"
									required
									@blur="touched.enfermedadActual = true"
								></textarea>
								<small
									v-if="touched.enfermedadActual && !form.enfermedadActual.trim()"
									class="help-text error"
								>
									Describa la enfermedad actual del paciente.
								</small>
							</div>
						</div>
					</div>
				</details>

				<details class="case-form-section">
					<summary class="form-section-title">
						<span class="form-section-number">03</span
						><span class="form-section-label">Signos vitales y antropometría</span>
					</summary>
					<div class="case-form-section__content">
						<div class="form-grid">
							<div
								class="form-field"
								:class="{
									'is-invalid': touched.peso && form.peso <= 0,
									'is-valid': touched.peso && form.peso > 0,
								}"
							>
								<label for="peso"
									>Peso (kg) <span class="required-mark" aria-hidden="true">*</span></label
								>
								<input
									id="peso"
									type="number"
									min="0"
									step="any"
									v-model.number="form.peso"
									:aria-invalid="touched.peso && !isPositiveMeasurement(form.peso)"
									placeholder="Ej: 70.5"
									required
									@blur="touched.peso = true"
								/>
								<small
									v-if="touched.peso && !isPositiveMeasurement(form.peso)"
									class="help-text error"
								>
									Ingrese un peso mayor que cero.
								</small>
							</div>

							<div
								class="form-field"
								:class="{
									'is-invalid': touched.talla && form.talla <= 0,
									'is-valid': touched.talla && form.talla > 0,
								}"
							>
								<label for="talla"
									>Talla (cm) <span class="required-mark" aria-hidden="true">*</span></label
								>
								<input
									id="talla"
									type="number"
									min="0"
									step="any"
									v-model.number="form.talla"
									:aria-invalid="touched.talla && !isPositiveMeasurement(form.talla)"
									placeholder="Ej: 165.0"
									required
									@blur="touched.talla = true"
								/>
								<small
									v-if="touched.talla && !isPositiveMeasurement(form.talla)"
									class="help-text error"
								>
									Ingrese una talla mayor que cero.
								</small>
							</div>
						</div>
					</div>
				</details>

				<details class="case-form-section">
					<summary class="form-section-title">
						<span class="form-section-number">04</span
						><span class="form-section-label">Examen físico general</span>
					</summary>
					<div class="case-form-section__content">
						<div class="form-grid">
							<div
								class="form-field"
								:class="{
									'is-invalid': touched.facies && !form.facies.trim(),
									'is-valid': touched.facies && !!form.facies.trim(),
								}"
							>
								<label for="facies"
									>Facies <span class="required-mark" aria-hidden="true">*</span></label
								>
								<textarea
									id="facies"
									v-model.trim="form.facies"
									:aria-invalid="touched.facies && !form.facies.trim()"
									rows="2"
									placeholder="Aspecto general del rostro"
									required
									@blur="touched.facies = true"
								></textarea>
								<small v-if="touched.facies && !form.facies.trim()" class="help-text error">
									Describa las facies del paciente.
								</small>
							</div>
							<div
								class="form-field"
								:class="{
									'is-invalid': touched.marcha && !form.marcha.trim(),
									'is-valid': touched.marcha && !!form.marcha.trim(),
								}"
							>
								<label for="marcha"
									>Marcha <span class="required-mark" aria-hidden="true">*</span></label
								>
								<textarea
									id="marcha"
									v-model.trim="form.marcha"
									:aria-invalid="touched.marcha && !form.marcha.trim()"
									rows="2"
									placeholder="Descripción de la forma de caminar"
									required
									@blur="touched.marcha = true"
								></textarea>
								<small v-if="touched.marcha && !form.marcha.trim()" class="help-text error">
									Describa la marcha del paciente.
								</small>
							</div>
						</div>
					</div>
				</details>

				<details class="case-form-section">
					<summary class="form-section-title">
						<span class="form-section-number">05</span
						><span class="form-section-label">Examen regional</span>
					</summary>
					<div class="case-form-section__content">
						<div class="form-grid">
							<div
								class="form-field"
								:class="{
									'is-invalid': touched.craneo && !form.craneo.trim(),
									'is-valid': touched.craneo && !!form.craneo.trim(),
								}"
							>
								<label for="craneo"
									>Cráneo <span class="required-mark" aria-hidden="true">*</span></label
								>
								<textarea
									id="craneo"
									v-model.trim="form.craneo"
									:aria-invalid="touched.craneo && !form.craneo.trim()"
									rows="2"
									placeholder="Forma, simetría, prominencias óseas"
									required
									@blur="touched.craneo = true"
								></textarea>
								<small v-if="touched.craneo && !form.craneo.trim()" class="help-text error">
									Describa el examen del cráneo.
								</small>
							</div>
							<div
								class="form-field"
								:class="{
									'is-invalid': touched.CarayCuello && !form.CarayCuello.trim(),
									'is-valid': touched.CarayCuello && !!form.CarayCuello.trim(),
								}"
							>
								<label for="caraycuello"
									>Cara y cuello <span class="required-mark" aria-hidden="true">*</span></label
								>
								<textarea
									id="caraycuello"
									v-model.trim="form.CarayCuello"
									:aria-invalid="touched.CarayCuello && !form.CarayCuello.trim()"
									rows="2"
									placeholder="Simetría facial, ganglios, perfil"
									required
									@blur="touched.CarayCuello = true"
								></textarea>
								<small
									v-if="touched.CarayCuello && !form.CarayCuello.trim()"
									class="help-text error"
								>
									Describa el examen de cara y cuello.
								</small>
							</div>
						</div>
					</div>
				</details>

				<details class="case-form-section">
					<summary class="form-section-title">
						<span class="form-section-number">06</span
						><span class="form-section-label">Examen estomatológico</span>
					</summary>
					<div class="case-form-section__content">
						<div class="form-grid">
							<div
								class="form-field"
								:class="{
									'is-invalid': touched.ATM && !form.ATM.trim(),
									'is-valid': touched.ATM && !!form.ATM.trim(),
								}"
							>
								<label for="atm"
									>ATM (Articulación temporomandibular)
									<span class="required-mark" aria-hidden="true">*</span></label
								>
								<textarea
									id="atm"
									v-model.trim="form.ATM"
									:aria-invalid="touched.ATM && !form.ATM.trim()"
									rows="2"
									placeholder="Dolor, chasquidos, limitación de movimiento"
									required
									@blur="touched.ATM = true"
								></textarea>
								<small v-if="touched.ATM && !form.ATM.trim()" class="help-text error">
									Describa el examen de la ATM.
								</small>
							</div>
							<div
								class="form-field"
								:class="{
									'is-invalid': touched.PielyMucosa && !form.PielyMucosa.trim(),
									'is-valid': touched.PielyMucosa && !!form.PielyMucosa.trim(),
								}"
							>
								<label for="pielymucosa"
									>Piel y mucosa oral <span class="required-mark" aria-hidden="true">*</span></label
								>
								<textarea
									id="pielymucosa"
									v-model.trim="form.PielyMucosa"
									:aria-invalid="touched.PielyMucosa && !form.PielyMucosa.trim()"
									rows="2"
									placeholder="Color, textura, lesiones, humedad"
									required
									@blur="touched.PielyMucosa = true"
								></textarea>
								<small
									v-if="touched.PielyMucosa && !form.PielyMucosa.trim()"
									class="help-text error"
								>
									Describa el estado de piel y mucosa oral.
								</small>
							</div>
						</div>
					</div>
				</details>

				<details class="case-form-section">
					<summary class="form-section-title">
						<span class="form-section-number">07</span
						><span class="form-section-label">Preguntas específicas</span>
					</summary>
					<div class="case-form-section__content">
						<PreguntasDinamicas
							v-if="questionStatus === 'ready' && preguntasDinamicas.length > 0"
							:preguntas="preguntasDinamicas"
							:show-heading="false"
							@update:respuestas="respuestasDinamicas = $event"
							:disabled="isSaving"
							:show-validation-errors="showDynamicValidationErrors"
						/>
						<p v-else-if="questionStatus === 'ready'" class="dynamic-questions-empty">
							No hay preguntas adicionales para esta especialidad.
						</p>
						<p v-else-if="questionStatus === 'loading'" role="status">
							Cargando preguntas de la especialidad…
						</p>
						<div v-else>
							<p class="help-text error" role="alert">
								No se pudieron cargar las preguntas de la especialidad.
							</p>
							<button class="btn btn-secondary" type="button" @click="questionReload++">
								Reintentar carga
							</button>
						</div>
					</div>
				</details>

				<details class="case-form-section">
					<summary class="form-section-title">
						<span class="form-section-number">08</span
						><span class="form-section-label">Odontograma</span>
					</summary>
					<div class="case-form-section__content">
						<OdontogramaSincronizado :estado="estadoOdontograma" :disabled="isSaving" />
					</div>
				</details>

				<details class="case-form-section">
					<summary class="form-section-title">
						<span class="form-section-number">09</span
						><span class="form-section-label">Adjuntos del caso</span>
					</summary>
					<div class="case-form-section__content">
						<div class="adjuntos-box">
							<div class="adjuntos-actions">
								<input
									ref="adjuntosInputRef"
									type="file"
									class="adjuntos-input"
									multiple
									accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.txt"
									@change="handleAdjuntosSeleccionados"
								/>
								<button
									class="btn btn-secondary"
									type="button"
									:disabled="isSaving"
									@click="abrirSelectorAdjuntos"
								>
									Añadir archivos o imágenes
								</button>
							</div>

							<p v-if="adjuntosSeleccionados.length === 0" class="adjuntos-empty">
								No hay adjuntos seleccionados.
							</p>

							<ul v-else class="adjuntos-list">
								<li
									v-for="(archivo, index) in adjuntosSeleccionados"
									:key="`${archivo.name}-${index}`"
									class="adjunto-item"
								>
									<div class="adjunto-info">
										<strong>{{ archivo.name }}</strong>
										<span>{{ formatFileSize(archivo.size) }}</span>
									</div>
									<button
										class="btn btn-link danger"
										type="button"
										:disabled="isSaving"
										@click="removeAdjunto(index)"
									>
										Quitar
									</button>
								</li>
							</ul>
						</div>
					</div>
				</details>

				<p v-if="saveError" class="help-text error" role="alert">{{ saveError }}</p>
				<div class="form-actions">
					<button class="btn btn-secondary" type="button" @click="goBack">Cancelar</button>
					<button
						class="btn btn-primary save-case-button"
						type="submit"
						:disabled="isSaving || !isFormValid"
						:aria-busy="isSaving"
					>
						<span v-if="isSaving" class="save-spinner" aria-hidden="true"></span>
						{{ isSaving ? 'Guardando caso…' : 'Guardar caso clínico' }}
					</button>
				</div>
			</form>
		</div>
	</section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { getErrorMessage } from '@/utils/errorHandler'
import { useProfesoresEspecialidades } from '@/composables/useProfesoresEspecialidades'
import { pacientesService } from '@/services/estudiantes/Pacientes/pacientes.service'
import { especialidadesService } from '@/services/Admin/especialidades.service'
import { casosClinicosService, type ProfesorElegible } from '@/services/estudiantes/CasosClinicos/casos-clinicos.service'
import { odontogramaService } from '@/services/estudiantes/Odontograma/odontograma.service'
import { preguntasClinicasService } from '@/services/Profesores/preguntas-clinicas.service'
import { archivosService } from '@/services/common/archivos.service'
import OdontogramaSincronizado from '@/components/estudiantes/Odontograma/OdontogramaSincronizado.vue'
import PreguntasDinamicas from '@/components/estudiantes/PreguntasDinamicas.vue'
import type { Paciente } from '@/types/pacientes.types'
import type { Especialidad } from '@/types/especialidades.types'
import type { CrearCasoClinicoDto } from '@/types/casosClinicos.types'
import { useOdontograma } from '@/composables/useOdontograma'
import type { PreguntaClinica, RespuestaClinicaInput } from '@/types/preguntasClinicas.types'
import '@/assets/styles/Estudiantes/Casoclinico.css'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const paciente = ref<Paciente | null>(null)
const todosProfesores = ref<ProfesorElegible[]>([])
const todasEspecialidades = ref<Especialidad[]>([])
const isLoading = ref(true)
const isSaving = ref(false)
const saveError = ref('')
const loadError = ref<string | null>(null)
const profesoresError = ref<string | null>(null)
const searchTerm = ref('')
const searchResults = ref<Paciente[]>([])
const isSearching = ref(false)
const searchError = ref<string | null>(null)
const estadoOdontograma = useOdontograma()
const {
	dientes: odontogramaDientes,
	observacionGeneral: odontogramaGeneral,
	conclusion: odontogramaConclusion,
} = estadoOdontograma
const isSavingOdontograma = ref(false)
const preguntasDinamicas = ref<PreguntaClinica[]>([])
const questionStatus = ref<'ready' | 'loading' | 'error'>('ready')
const respuestasDinamicas = ref<RespuestaClinicaInput[]>([])
const adjuntosInputRef = ref<HTMLInputElement | null>(null)
const adjuntosSeleccionados = ref<File[]>([])
const hasAttemptedSearch = ref(false)
const showDynamicValidationErrors = ref(false)

const touched = reactive({
	profesorId: false,
	especialidadId: false,
	motivoConsulta: false,
	enfermedadActual: false,
	peso: false,
	talla: false,
	facies: false,
	marcha: false,
	craneo: false,
	CarayCuello: false,
	ATM: false,
	PielyMucosa: false,
})

const pacienteId = computed(() => Number(route.query.pacienteId || 0))
const estudianteId = computed(() => authStore.user?.id || 0)
const estudianteNombre = computed(() => authStore.fullName || 'Estudiante')
const pacienteSeleccionadoId = computed(() => paciente.value?.id || 0)

// Usar el composable para filtrado inteligente
const {
	profesorSeleccionadoId,
	especialidadSeleccionadaId,
	profesoresFiltrados,
	especialidadesFiltradas,
	isValidCombination,
} = useProfesoresEspecialidades(todosProfesores, todasEspecialidades)

const form = reactive({
	profesorId: 0,
	especialidadId: 0,
	ATM: '',
	CarayCuello: '',
	PielyMucosa: '',
	craneo: '',
	enfermedadActual: '',
	facies: '',
	marcha: '',
	motivoConsulta: '',
	peso: 0,
	talla: 0,
})

const handleProfesorChange = () => {
	touched.profesorId = true
	profesorSeleccionadoId.value = form.profesorId
}

const handleEspecialidadChange = () => {
	touched.especialidadId = true
	especialidadSeleccionadaId.value = form.especialidadId
}

const loadQuestions = async (especialidadId: number, isCurrent: () => boolean) => {
	preguntasDinamicas.value = []
	respuestasDinamicas.value = []
	showDynamicValidationErrors.value = false
	questionStatus.value = especialidadId > 0 ? 'loading' : 'ready'
	if (especialidadId <= 0) return

	try {
		const preguntas = await preguntasClinicasService.getAll({ especialidadId })
		if (!isCurrent()) return
		preguntasDinamicas.value = preguntas
		questionStatus.value = 'ready'
	} catch (error) {
		if (!isCurrent()) return
		console.error('Error cargando preguntas dinámicas:', error)
		questionStatus.value = 'error'
	}
}

const questionReload = ref(0)
watch([() => form.especialidadId, questionReload], ([especialidadId], _, onCleanup) => {
	let current = true
	onCleanup(() => {
		current = false
	})
	void loadQuestions(especialidadId, () => current)
})

const isPositiveMeasurement = (value: number) => Number.isFinite(value) && value > 0

const formChecks = computed(() => {
	const checks: [label: string, valid: boolean][] = [
		[
			'seleccionar un paciente activo',
			pacienteSeleccionadoId.value > 0 && paciente.value?.activo !== false,
		],
		['iniciar sesión', estudianteId.value > 0],
		['profesor asignado', todosProfesores.value.some((profesor) => profesor.id === form.profesorId)],
		['especialidad', form.especialidadId > 0],
		['profesor/especialidad compatible', isValidCombination.value],
		['cargar las preguntas de la especialidad', questionStatus.value === 'ready'],
		['motivo de consulta', Boolean(form.motivoConsulta.trim())],
		['enfermedad actual', Boolean(form.enfermedadActual.trim())],
		['peso', isPositiveMeasurement(form.peso)],
		['talla', isPositiveMeasurement(form.talla)],
		['facies', Boolean(form.facies.trim())],
		['marcha', Boolean(form.marcha.trim())],
		['cráneo', Boolean(form.craneo.trim())],
		['cara y cuello', Boolean(form.CarayCuello.trim())],
		['ATM', Boolean(form.ATM.trim())],
		['piel y mucosa', Boolean(form.PielyMucosa.trim())],
	]
	for (const pregunta of preguntasDinamicas.value) {
		if (!pregunta.obligatoria) continue
		checks.push([
			pregunta.texto,
			respuestasDinamicas.value.some(
				(respuesta) =>
					respuesta.preguntaId === pregunta.id && respuesta.respuesta.trim().length > 0,
			),
		])
	}
	return checks
})

const pendingFields = computed(() =>
	formChecks.value.filter(([, valid]) => !valid).map(([label]) => label),
)
const isFormValid = computed(() => pendingFields.value.length === 0)

const completionPercentage = computed(() => {
	const total = formChecks.value.length
	return Math.floor(((total - pendingFields.value.length) / total) * 100)
})

const pendingFieldsPreview = computed(() => {
	const pending = pendingFields.value
	return (
		pending.slice(0, 3).join(' · ') + (pending.length > 3 ? ` · +${pending.length - 3} más` : '')
	)
})

const loadData = async () => {
	isLoading.value = true
	loadError.value = null
	profesoresError.value = null
	try {
		const [especialidadesResponse, profesores] = await Promise.all([
			especialidadesService.getAll(),
			casosClinicosService.getProfesoresElegibles(),
		])

		todasEspecialidades.value = especialidadesResponse
		todosProfesores.value = profesores
		if (!profesores.length) profesoresError.value = 'No hay profesores elegibles para asignar.'

		if (pacienteId.value > 0) {
			paciente.value = await pacientesService.getById(pacienteId.value).catch(() => {
				toast.error('No se pudo cargar el paciente seleccionado. Puedes buscarlo de nuevo.')
				return null
			})
		}

		if (todosProfesores.value.length === 1) {
			form.profesorId = todosProfesores.value[0]?.id || 0
			profesorSeleccionadoId.value = form.profesorId
		}

		if (especialidadesFiltradas.value.length === 1) {
			form.especialidadId = especialidadesFiltradas.value[0]?.id || 0
			especialidadSeleccionadaId.value = form.especialidadId
		}
	} catch (error) {
		console.error('Error cargando datos:', error)
		loadError.value = `No se pudo cargar el formulario. ${getErrorMessage(error)}`
	} finally {
		isLoading.value = false
	}
}

const handleSearch = async () => {
	hasAttemptedSearch.value = true
	const term = searchTerm.value.trim()
	if (!term) {
		searchError.value = 'Ingrese un nombre o apellido para buscar.'
		searchResults.value = []
		return
	}

	const parts = term.split(/\s+/).filter((p) => p.length > 0)
	if (parts.length === 0) {
		searchError.value = 'Ingrese un nombre o apellido válido.'
		searchResults.value = []
		return
	}

	const filters: Record<string, string | number> = {
		nombre: parts[0] || '',
	}
	if (parts.length > 1) {
		filters.apellido = parts.slice(1).join(' ')
	}
	filters.limit = 15

	try {
		isSearching.value = true
		searchError.value = null
		const exactResponse = await pacientesService.getAll(filters)
		let encontrados = exactResponse.data

		if (encontrados.length === 0 && parts.length > 1) {
			const nombreResponse = await pacientesService.getAll({
				nombre: parts[0],
				limit: 15,
			})
			encontrados = nombreResponse.data
		}

		if (encontrados.length === 0 && parts.length > 1) {
			const apellidoResponse = await pacientesService.getAll({
				apellido: parts.slice(1).join(' '),
				limit: 15,
			})
			encontrados = apellidoResponse.data
		}

		const idsUnicos = new Set<number>()
		searchResults.value = encontrados.filter((paciente) => {
			if (idsUnicos.has(paciente.id)) return false
			idsUnicos.add(paciente.id)
			return true
		})

		if (searchResults.value.length === 0) {
			searchError.value = 'No se encontraron pacientes con ese nombre o apellido.'
		}
	} catch (error) {
		console.error('Error buscando pacientes:', error)
		searchError.value = 'No se pudo buscar pacientes.'
		searchResults.value = []
	} finally {
		isSearching.value = false
	}
}

const selectPaciente = (item: Paciente) => {
	paciente.value = item
	searchResults.value = []
	searchError.value = null
	hasAttemptedSearch.value = false
	searchTerm.value = `${item.nombre} ${item.apellido}`.trim()
	router.replace({
		name: 'estudiantes-casos-clinicos-nuevo',
		query: { pacienteId: String(item.id) },
	})
}

const clearPaciente = () => {
	paciente.value = null
	searchTerm.value = ''
	searchResults.value = []
	searchError.value = null
	hasAttemptedSearch.value = false
	router.replace({ name: 'estudiantes-casos-clinicos-nuevo', query: {} })
}

const expandInvalidSection = (event: Event) => {
	const campo = event.target
	if (!(campo instanceof HTMLElement)) return
	const seccion = campo.closest<HTMLDetailsElement>('details.case-form-section')
	if (seccion) seccion.open = true
}

const handleSubmit = async () => {
	if (isSaving.value) return
	saveError.value = ''
	if (!isFormValid.value) {
		touched.profesorId = true
		touched.especialidadId = true
		touched.motivoConsulta = true
		touched.enfermedadActual = true
		touched.peso = true
		touched.talla = true
		touched.facies = true
		touched.marcha = true
		touched.craneo = true
		touched.CarayCuello = true
		touched.ATM = true
		touched.PielyMucosa = true
		hasAttemptedSearch.value = paciente.value === null
		showDynamicValidationErrors.value = true
		toast.error('Revise los campos marcados antes de guardar el caso clínico.')
		return
	}

	if (!paciente.value) {
		toast.error('Paciente no encontrado')
		return
	}

	const payload: CrearCasoClinicoDto = {
		pacienteId: paciente.value.id,
		profesorId: form.profesorId,
		estudianteId: estudianteId.value,
		especialidadId: form.especialidadId,
		ATM: form.ATM.trim(),
		CarayCuello: form.CarayCuello.trim(),
		PielyMucosa: form.PielyMucosa.trim(),
		craneo: form.craneo.trim(),
		enfermedadActual: form.enfermedadActual.trim(),
		facies: form.facies.trim(),
		marcha: form.marcha.trim(),
		motivoConsulta: form.motivoConsulta.trim(),
		peso: form.peso,
		talla: form.talla,
		respuestas: respuestasDinamicas.value.length > 0 ? respuestasDinamicas.value : undefined,
	}

	try {
		isSaving.value = true
		const casoCreado = await casosClinicosService.create(payload)

		let odontogramaGuardado = true
		const debeGuardarOdontograma =
			odontogramaDientes.value.length > 0 ||
			Boolean(odontogramaGeneral.value.trim()) ||
			Boolean(odontogramaConclusion.value.trim())

		if (debeGuardarOdontograma) {
			try {
				isSavingOdontograma.value = true
				await odontogramaService.save({
					casoClinicoId: casoCreado.id,
					estudianteId: estudianteId.value,
					conclusion: odontogramaConclusion.value.trim() || undefined,
					observacionGeneral: odontogramaGeneral.value.trim() || undefined,
					dientes: odontogramaDientes.value,
				})
			} catch (error) {
				console.error('Error guardando odontograma:', error)
				odontogramaGuardado = false
				toast.warning('Caso clínico guardado, pero no se pudo guardar el odontograma')
			} finally {
				isSavingOdontograma.value = false
			}
		}

		let adjuntosFallidos = 0
		if (adjuntosSeleccionados.value.length > 0) {
			const resultados = await Promise.allSettled(
				adjuntosSeleccionados.value.map((file) =>
					archivosService.upload({
						file,
						entidadTipo: 'CASO_CLINICO',
						entidadId: casoCreado.id,
						descripcion: `Adjunto de caso clínico #${casoCreado.id}`,
					}),
				),
			)

			adjuntosFallidos = resultados.filter((resultado) => resultado.status === 'rejected').length
		}

		if (odontogramaGuardado && adjuntosFallidos === 0) {
			toast.success('Caso clínico creado correctamente')
		} else if (adjuntosFallidos > 0) {
			toast.warning(
				`Caso clínico creado, pero ${adjuntosFallidos} archivo(s) no se pudieron adjuntar`,
			)
		}
		router.push({ name: 'estudiantes-pacientes' })
	} catch (error) {
		console.error('Error guardando caso clínico:', error)
		saveError.value = getErrorMessage(error)
		toast.error(saveError.value)
	} finally {
		isSaving.value = false
		isSavingOdontograma.value = false
	}
}

const goBack = () => {
	router.push({ name: 'estudiantes-pacientes' })
}

const abrirSelectorAdjuntos = () => {
	adjuntosInputRef.value?.click()
}

const handleAdjuntosSeleccionados = (event: Event) => {
	const input = event.target as HTMLInputElement
	const files = input.files ? Array.from(input.files) : []

	if (files.length === 0) {
		return
	}

	adjuntosSeleccionados.value = [...adjuntosSeleccionados.value, ...files]
	input.value = ''
}

const removeAdjunto = (index: number) => {
	adjuntosSeleccionados.value.splice(index, 1)
}

const formatFileSize = (size: number) => {
	if (size < 1024) return `${size} B`
	if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
	return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

onMounted(loadData)
</script>