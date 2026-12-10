<template>
	<aside class="app-sidebar" :class="{ 'is-collapsed': isCollapsed }">
		<!-- Botón para colapsar/expandir -->
		<button
			class="sidebar-toggle"
			@click="toggle"
			:aria-label="isCollapsed ? 'Expandir menú' : 'Colapsar menú'"
		>
			<i :class="isCollapsed ? 'fas fa-chevron-right' : 'fas fa-chevron-left'"></i>
		</button>

		<!-- Navegación principal -->
		<nav class="sidebar-nav">
			<template v-for="section in visibleSections" :key="section.title">
				<div class="nav-section" v-if="!isCollapsed">
					<span class="nav-section-title">{{ section.title }}</span>
				</div>

				<ul class="nav-list">
					<li v-for="item in section.items" :key="item.to">
						<router-link
							:to="item.to"
							class="nav-item"
							:class="{ active: isActive(item.to) }"
							aria-current="page"
						>
							<i :class="item.icon" class="nav-icon"></i>
							<span class="nav-text">{{ item.label }}</span>
						</router-link>
					</li>
				</ul>
			</template>
		</nav>

		<!-- Footer del sidebar -->
		<div class="sidebar-footer" v-if="!isCollapsed">
			<div class="footer-brand">
				<img src="@/assets/images/LOGO-ULEAM.png" alt="ULEAM" class="footer-logo" />
				<div class="footer-copy">
					<strong>Sistema Odontológico</strong>
					<span>Facultad de Odontología · ULEAM</span>
				</div>
			</div>
		</div>
	</aside>

	<!-- Overlay móvil -->
	<div v-if="isMobile && !isCollapsed" class="sidebar-overlay" @click="collapse"></div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSidebar } from '@/composables/useSidebar'
import { menuSections } from '@/Config/menu'
import { usePermissions } from '@/composables/usePermissions'

const route = useRoute()
const { isCollapsed, isMobile, toggle, collapse } = useSidebar()
const { hasAnyRole } = usePermissions()

const visibleSections = computed(() => {
	return menuSections
		.map((section) => {
			const items = section.items.filter((item) => {
				if (!item.roles || item.roles.length === 0) return true
				return hasAnyRole(item.roles)
			})
			return { ...section, items }
		})
		.filter((section) => section.items.length > 0)
})

const isActive = (to: string) => {
	return route.path === to || route.path.startsWith(to + '/')
}
</script>

<style scoped>
/* ========== SIDEBAR PRINCIPAL ========== */
.app-sidebar {
	position: fixed;
	left: 0;
	top: 64px;
	bottom: 0;
	width: 260px;
	background: var(--color-sidebar-bg);
	border-right: 1px solid var(--color-border-light);
	transition: transform 0.3s ease, width 0.3s ease;
	z-index: 90;
	display: flex;
	flex-direction: column;
	overflow-y: auto;
	overflow-x: hidden;
}

.app-sidebar.is-collapsed {
	width: 64px;
}

/* ========== BOTON DE TOGGLE ========== */
.sidebar-toggle {
	position: absolute;
	top: 0.75rem;
	right: 0.5rem;
	width: 36px;
	height: 36px;
	border-radius: var(--border-radius);
	border: 1px solid var(--color-border);
	background: var(--color-surface);
	color: var(--color-text-secondary);
	cursor: pointer;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: var(--shadow-sm);
	transition: var(--transition-base);
	z-index: 10;
}

.app-sidebar.is-collapsed .sidebar-toggle {
	right: 50%;
	transform: translateX(50%);
}

.sidebar-toggle:hover {
	background: var(--color-primary);
	color: var(--color-text-inverse);
	border-color: var(--color-primary);
}

.sidebar-toggle i {
	font-size: 0.875rem;
}

/* ========== NAVEGACIÓN ========== */
.sidebar-nav {
	flex: 1;
	padding: 2rem 0.75rem 1rem;
}

.nav-section {
	padding: 0.75rem 0.75rem 0.35rem;
	margin-bottom: 0.25rem;
}

.nav-section-title {
	font-size: 0.65rem;
	font-weight: 800;
	text-transform: uppercase;
	letter-spacing: 0.14em;
	color: var(--color-text-muted);
}

.nav-list {
	list-style: none;
	padding: 0;
	margin: 0;
}

.nav-list li {
	margin-bottom: 0.15rem;
}

/* Items del menú */
.nav-item {
	display: flex;
	align-items: center;
	gap: 0.875rem;
	padding: 0.68rem 0.875rem;
	border-radius: 0.75rem;
	color: var(--color-text-secondary);
	text-decoration: none;
	font-weight: 500;
	font-size: 0.875rem;
	transition: var(--transition-base);
	position: relative;
}

.nav-item:hover {
	background: var(--color-background-secondary);
	color: var(--color-text-primary);
}

.nav-item.active {
	background: color-mix(in srgb, var(--color-accent) 12%, transparent);
	color: var(--color-accent-dark);
	box-shadow: inset 3px 0 0 var(--color-accent);
}

.nav-icon {
	width: 24px;
	height: 24px;
	border-radius: 0.5rem;
	display: grid;
	place-items: center;
	background: var(--color-surface);
	color: var(--color-text-secondary);
	font-size: 1rem;
	flex-shrink: 0;
}

.nav-item:hover .nav-icon {
	background: var(--color-background-tertiary);
	color: var(--color-text-primary);
}

.nav-item.active .nav-icon {
	background: var(--color-accent);
	color: var(--color-text-inverse);
}

.nav-text {
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

/* Ocultar texto cuando está colapsado */
.app-sidebar.is-collapsed .nav-section,
.app-sidebar.is-collapsed .nav-section-title,
.app-sidebar.is-collapsed .nav-text {
	display: none;
}

.app-sidebar.is-collapsed .nav-item {
	justify-content: center;
	padding: 0.75rem 0;
}

/* ========== FOOTER DEL SIDEBAR ========== */
.sidebar-footer {
	margin: 1rem 0.75rem;
	padding: 0.875rem;
	border-radius: 0.875rem;
	border: 1px solid var(--color-border-light);
	background: var(--color-surface);
}

.footer-brand {
	display: flex;
	align-items: center;
	gap: 0.75rem;
}

.footer-logo {
	width: 32px;
	height: 32px;
	object-fit: contain;
	flex-shrink: 0;
}

.footer-copy {
	display: flex;
	flex-direction: column;
	line-height: 1.15;
	min-width: 0;
}

.footer-copy strong {
	color: var(--color-text-primary);
	font-size: 0.82rem;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.footer-copy span {
	margin-top: 0.15rem;
	font-size: 0.68rem;
	color: var(--color-text-muted);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.app-sidebar.is-collapsed .footer-brand {
	justify-content: center;
	padding: 0.5rem 0;
}

.app-sidebar.is-collapsed .footer-logo {
	width: 28px;
	height: 28px;
}

.app-sidebar.is-collapsed .footer-copy strong,
.app-sidebar.is-collapsed .footer-copy span {
	display: none;
}

/* ========== RESPONSIVE ========== */
@media (max-width: 1024px) {
	.app-sidebar {
		top: 0;
		height: 100vh;
		width: 64px;
	}

	.app-sidebar.is-open {
		width: 260px;
		box-shadow: var(--shadow-lg);
		z-index: 95;
	}

	.sidebar-toggle {
		width: 28px;
		height: 28px;
	}

	.sidebar-nav {
		padding-top: 3rem;
	}
}

@media (max-width: 768px) {
	.app-sidebar {
		width: 60px;
	}

	.app-sidebar.is-open {
		width: 240px;
		max-width: calc(100vw - 60px);
	}

	.sidebar-toggle {
		width: 26px;
		height: 26px;
	}

	.sidebar-toggle i {
		font-size: 0.75rem;
	}

	.sidebar-nav {
		padding: 3rem 0.25rem 1rem;
	}

	.nav-item {
		padding: 0.6rem 0.5rem;
	}

	.nav-item i {
		font-size: 0.95rem;
		min-width: 22px;
	}
}

@media (max-width: 480px) {
	.app-sidebar {
		width: 56px;
	}

	.app-sidebar.is-open {
		width: calc(100vw - 56px);
		max-width: 240px;
	}

	.sidebar-toggle {
		width: 24px;
		height: 24px;
	}

	.sidebar-toggle i {
		font-size: 0.7rem;
	}

	.nav-item {
		padding: 0.55rem 0.4rem;
	}

	.nav-item i {
		font-size: 0.9rem;
		min-width: 20px;
	}
}

/* ========== SCROLLBAR ========== */
.app-sidebar::-webkit-scrollbar {
	width: 6px;
}

.app-sidebar::-webkit-scrollbar-track {
	background: transparent;
}

.app-sidebar::-webkit-scrollbar-thumb {
	background: var(--color-border);
	border-radius: 3px;
}
</style>
