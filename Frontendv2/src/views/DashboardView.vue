<template>
	<div class="dashboard-page">
		<!-- Panel principal -->
		<section class="main-panel">
			<div class="panel-content">
				<span class="eyebrow">Panel principal</span>
				<h1>Buenos días, {{ firstName }}</h1>
				<p>{{ welcomeMessage }}</p>
			</div>
			<div class="date-card">
				<i class="fas fa-calendar-day"></i>
				<div>
					<span>Hoy</span>
					<strong>{{ formattedDate }}</strong>
				</div>
			</div>
		</section>

		<!-- Grid de tarjetas -->
		<section class="summary-grid">
			<article class="summary-card">
				<span class="summary-icon green"><i class="fas fa-file-medical"></i></span>
				<div>
					<span>Casos clínicos</span>
					<strong>Acceso completo</strong>
				</div>
			</article>
			<article class="summary-card">
				<span class="summary-icon blue"><i class="fas fa-user-injured"></i></span>
				<div>
					<span>Pacientes</span>
					<strong>Gestión clínica</strong>
				</div>
			</article>
			<article class="summary-card">
				<span class="summary-icon red"><i class="fas fa-calendar-check"></i></span>
				<div>
					<span>Agenda</span>
					<strong>Visitas y citas</strong>
				</div>
			</article>
			<article class="summary-card">
				<span class="summary-icon gold"><i class="fas fa-folder-open"></i></span>
				<div>
					<span>Archivos</span>
					<strong>Documentación</strong>
				</div>
			</article>
		</section>

		<!-- Contenido de dos columnas -->
		<section class="dashboard-grid">
			<!-- Accesos directos -->
			<article class="panel quick-panel">
				<div class="panel-heading">
					<div>
						<span class="eyebrow">Accesos directos</span>
						<h2>¿Qué deseas hacer?</h2>
					</div>
				</div>
				<div class="quick-actions">
					<router-link
						v-for="action in quickActions"
						:key="action.to"
						:to="action.to"
						class="quick-action"
					>
						<span class="action-icon"><i :class="action.icon"></i></span>
						<span>
							<strong>{{ action.label }}</strong>
							<small>{{ action.description }}</small>
						</span>
						<i class="fas fa-chevron-right action-arrow"></i>
					</router-link>
				</div>
			</article>

			<!-- Sesión actual -->
			<article class="panel account-panel">
				<div class="panel-heading">
					<div>
						<span class="eyebrow">Sesión actual</span>
						<h2>Tu cuenta</h2>
					</div>
				</div>
				<div class="account-profile">
					<span class="account-avatar">{{ firstName.charAt(0).toUpperCase() }}</span>
					<div>
						<strong>{{ authStore.fullName }}</strong>
						<span>{{ authStore.user?.email }}</span>
					</div>
				</div>
				<div class="account-status">
					<div class="account-status-left">
						<span class="status-dot"></span>
						<span>Sesión activa</span>
					</div>
					<strong>{{ authStore.userRole }}</strong>
				</div>
				<router-link to="/perfil" class="profile-link">
					Ver perfil
					<i class="fas fa-arrow-right"></i>
				</router-link>
			</article>
		</section>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
const authStore = useAuthStore()

const firstName = computed(() => authStore.user?.nombre || 'Usuario')
const formattedDate = computed(() =>
	new Intl.DateTimeFormat('es-EC', {
		weekday: 'long',
		day: 'numeric',
		month: 'long'
	}).format(new Date())
)

const welcomeMessage = computed(() => {
	const role = authStore.userRole
	if (role === 'Administrador') return 'Administra usuarios, especialidades y recursos del sistema.'
	if (role === 'Profesor') return 'Revisa casos, realiza observaciones y acompaña a tus estudiantes.'
	if (role === 'Estudiante') return 'Gestiona pacientes, casos clínicos y actividades asignadas.'
	if (role === 'Secretario') return 'Organiza las citas y consulta la agenda de la clínica.'
	return 'Accede a las herramientas disponibles para tu rol.'
})

const quickActions = computed(() => {
	const role = authStore.userRole
	if (role === 'Administrador') {
		return [
			{ to: '/admin/usuarios', icon: 'fas fa-users', label: 'Gestionar usuarios', description: 'Cuentas y roles del sistema' },
			{ to: '/admin/especialidades', icon: 'fas fa-stethoscope', label: 'Especialidades', description: 'Catálogo académico clínico' },
			{ to: '/profesor/casos-pendientes', icon: 'fas fa-inbox', label: 'Casos clínicos', description: 'Revisar actividad registrada' }
		]
	}
	if (role === 'Profesor') {
		return [
			{ to: '/profesor/casos-pendientes', icon: 'fas fa-inbox', label: 'Revisar casos', description: 'Casos pendientes de aprobación' },
			{ to: '/profesor/estudiantes', icon: 'fas fa-user-graduate', label: 'Mis estudiantes', description: 'Seguimiento académico' },
			{ to: '/profesor/archivos', icon: 'fas fa-folder-open', label: 'Gestión de archivos', description: 'Documentos de la clínica' }
		]
	}
	if (role === 'Secretario') {
		return [
			{ to: '/estudiantes/agenda', icon: 'fas fa-calendar-alt', label: 'Agenda', description: 'Agendar y reprogramar citas de la clínica' },
			{ to: '/perfil', icon: 'fas fa-user', label: 'Mi perfil', description: 'Consultar y actualizar mi cuenta' }
		]
	}
	return [
		{ to: '/estudiantes/pacientes', icon: 'fas fa-user-injured', label: 'Pacientes', description: 'Consultar y registrar pacientes' },
		{ to: '/estudiantes/casos-clinicos/nuevo', icon: 'fas fa-file-medical', label: 'Nuevo caso', description: 'Crear una historia clínica' },
		{ to: '/estudiantes/agenda', icon: 'fas fa-calendar-alt', label: 'Agenda', description: 'Revisar citas asignadas' }
	]
})
</script>

<style scoped>
.dashboard-page {
	max-width: 1380px;
	margin: 0 auto;
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
	min-height: calc(100vh - 64px);
}

/* ========== PANEL PRINCIPAL ========== */
.main-panel {
	min-height: 140px;
	border-radius: 1rem;
	padding: 1.5rem 2rem;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 2rem;
	color: white;
	background: linear-gradient(135deg, #4a7c59 0%, #6b9e84 100%);
	box-shadow: 0 6px 20px rgba(74, 124, 89, 0.14);
}

.panel-content {
	flex: 1;
}

.main-panel .eyebrow {
	color: rgba(255, 255, 255, 0.72);
	font-size: 0.72rem;
	font-weight: 800;
	text-transform: uppercase;
	letter-spacing: 0.11em;
	margin-bottom: 0.25rem;
	display: block;
}

.main-panel h1 {
	margin: 0.35rem 0 0.5rem;
	font-size: clamp(1.75rem, 3vw, 2.35rem);
	line-height: 1.12;
	color: white;
}

.main-panel p {
	max-width: 620px;
	color: rgba(255, 255, 255, 0.85);
	margin: 0;
	font-size: 0.95rem;
}

.date-card {
	min-width: 210px;
	display: flex;
	align-items: center;
	gap: 0.75rem;
	border: 1px solid rgba(255, 255, 255, 0.16);
	border-radius: 0.85rem;
	padding: 0.85rem 1rem;
	background: rgba(255, 255, 255, 0.1);
	backdrop-filter: blur(8px);
}

.date-card i {
	width: 38px;
	height: 38px;
	border-radius: 0.65rem;
	display: grid;
	place-items: center;
	background: rgba(255, 255, 255, 0.14);
	color: white;
}

.date-card div {
	display: flex;
	flex-direction: column;
}

.date-card span {
	font-size: 0.72rem;
	color: rgba(255, 255, 255, 0.72);
}

.date-card strong {
	margin-top: 0.15rem;
	font-size: 0.86rem;
	text-transform: capitalize;
	color: white;
}

/* ========== GRID DE TARJETAS ========== */
.summary-grid {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 1rem;
	margin: 0;
}

.summary-card {
	min-height: 112px;
	padding: 1.25rem;
	display: flex;
	align-items: center;
	gap: 0.875rem;
	background: var(--color-card-bg);
	border: 1px solid var(--color-border);
	border-radius: var(--border-radius-lg);
	box-shadow: var(--shadow-sm);
	transition: var(--transition-base);
}

.summary-card:hover {
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
	border-color: var(--color-border-dark);
}

.summary-card div {
	display: flex;
	flex-direction: column;
	min-width: 0;
}

.summary-card div span {
	color: var(--color-text-secondary);
	font-size: 0.78rem;
}

.summary-card div strong {
	margin-top: 0.25rem;
	color: var(--color-text-primary);
	font-size: 0.95rem;
}

.summary-icon {
	width: 46px;
	height: 46px;
	border-radius: 0.85rem;
	display: grid;
	place-items: center;
	flex-shrink: 0;
}

.summary-icon.green {
	background: #e8f2ec;
	color: #2f7652;
}
.summary-icon.blue {
	background: #edf3f7;
	color: #3e6f8e;
}
.summary-icon.red {
	background: #f7ebec;
	color: #a84248;
}
.summary-icon.gold {
	background: #f7f1df;
	color: #9b7026;
}

/* === Modo oscuro: tarjetas resumen === */
[data-theme="dark"] .summary-card div span {
	color: var(--color-text-secondary);
}
[data-theme="dark"] .summary-card div strong {
	color: var(--color-text-primary);
}

[data-theme="dark"] .summary-icon.green {
	background: #1b4332;
	color: #6ba078;
}
[data-theme="dark"] .summary-icon.blue {
	background: #1e3a5f;
	color: #8e9eab;
}
[data-theme="dark"] .summary-icon.red {
	background: #4a1a1a;
	color: #ef5350;
}
[data-theme="dark"] .summary-icon.gold {
	background: #4a3a1a;
	color: #ffcc02;
}

/* ========== DASHBOARD GRID ========== */
.dashboard-grid {
	display: grid;
	grid-template-columns: minmax(0, 1.65fr) minmax(260px, 0.75fr);
	gap: 1.25rem;
}

.panel {
	background: var(--color-card-bg);
	border: 1px solid var(--color-border);
	border-radius: var(--border-radius-lg);
	box-shadow: var(--shadow-sm);
	overflow: hidden;
	display: flex;
	flex-direction: column;
}

.panel-heading {
	padding: 1rem 1.25rem;
	border-bottom: 1px solid var(--color-border-light);
}

.panel-heading .eyebrow {
	color: var(--color-primary);
}

.panel-heading h2 {
	margin: 0.25rem 0 0;
	font-size: 1rem;
	color: var(--color-text-primary);
}

[data-theme="dark"] .panel-heading h2 {
	color: var(--color-text-primary);
}

.panel-content-inner {
	padding: 1.25rem;
	flex: 1;
}

/* ========== ACCIONES RAPIDAS ========== */
.quick-actions {
	display: grid;
	gap: 0.65rem;
	margin-top: 1rem;
}

.quick-action {
	min-height: 72px;
	display: grid;
	grid-template-columns: 42px 1fr auto;
	align-items: center;
	gap: 0.75rem;
	color: var(--color-text-primary);
	text-decoration: none;
	border: 1px solid var(--color-border-light);
	border-radius: 0.85rem;
	padding: 0.75rem;
	transition: 0.2s ease;
}

.quick-action:hover {
	border-color: rgba(14, 74, 50, 0.28);
	background: var(--color-background-secondary);
	transform: translateX(3px);
}

.action-icon {
	width: 42px;
	height: 42px;
	border-radius: 0.75rem;
	display: grid;
	place-items: center;
	background: var(--color-background-secondary);
	color: var(--color-primary);
}

.quick-action > span:nth-child(2) {
	display: flex;
	flex-direction: column;
}

.quick-action strong {
	color: var(--color-text-primary);
	font-size: 0.9rem;
}

.quick-action small {
	margin-top: 0.15rem;
	color: var(--color-text-muted);
	font-size: 0.75rem;
}

[data-theme="dark"] .quick-action strong {
	color: var(--color-text-primary);
}
[data-theme="dark"] .quick-action small {
	color: var(--color-text-muted);
}

.action-arrow {
	color: var(--color-text-muted);
	font-size: 0.7rem;
}

/* ========== CUENTA / SESION ========== */
.account-profile {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	margin-top: 1.25rem;
	padding: 0 1.25rem 1rem 1.25rem;
	border-bottom: 1px solid var(--color-border-light);
}

.account-avatar {
	width: 48px;
	height: 48px;
	border-radius: 50%;
	display: grid;
	place-items: center;
	background: var(--color-gradient-panel);
	color: white;
	font-size: 1.1rem;
	font-weight: 800;
	flex-shrink: 0;
}

.account-profile div {
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.account-profile strong {
	color: var(--color-text-primary);
}

.account-profile div span {
	margin-top: 0.2rem;
	color: var(--color-text-muted);
	overflow-wrap: anywhere;
	font-size: 0.78rem;
}

.account-status {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem;
	margin: 1rem 0;
	padding: 0 1.25rem;
	color: var(--color-text-secondary);
	font-size: 0.78rem;
}

.account-status strong {
	color: var(--color-primary);
	font-size: 0.72rem;
	text-transform: uppercase;
}

.status-dot {
	width: 8px;
	height: 8px;
	border-radius: 50%;
	background: #10b981;
	box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.12);
}

.account-status-left {
	display: flex;
	align-items: center;
	gap: 0.5rem;
}

.profile-link {
	height: 42px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	border-radius: 0.75rem;
	padding: 0 0.85rem;
	background: var(--color-background-secondary);
	color: var(--color-primary);
	text-decoration: none;
	font-size: 0.82rem;
	font-weight: 700;
	transition: var(--transition-base);
}

.profile-link:hover {
	background: var(--color-border-light);
}

/* ========== RESPONSIVE ========== */
@media (max-width: 768px) {
	.dashboard-page {
		margin: 0;
	}

	.main-panel {
		align-items: flex-start;
		flex-direction: column;
		padding: 1.25rem;
	}

	.date-card {
		min-width: 0;
		width: 100%;
	}

	.summary-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.dashboard-grid {
		grid-template-columns: 1fr;
	}
}

@media (max-width: 480px) {
	.summary-grid {
		grid-template-columns: 1fr;
	}

	.summary-card {
		min-height: 86px;
	}
}

.quick-action:focus-visible {
	outline: 2px solid var(--color-primary);
	outline-offset: 3px;
}
</style>
