<!--
  Componente: AppHeader

  Header reutilizable de la aplicación con:
  - Logo y branding institucional
  - Selector de tema claro/oscuro
  - Información del usuario actual
  - Acceso a perfil
  - Botón de cerrar sesión
-->

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useTheme } from '@/composables/useTheme'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const { toggleTheme, isDark } = useTheme()
const router = useRouter()

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

const handleGoProfile = () => {
  router.push('/perfil')
}
</script>

<template>
  <header class="app-header">
    <div class="header-content">
      <div class="brand">
        <img src="@/assets/images/LOGO-ULEAM.png" alt="ULEAM" class="brand-logo" />
        <div class="brand-copy">
          <span class="brand-title">Sistema Odontológico</span>
          <span class="brand-subtitle">Facultad de Odontología · ULEAM</span>
        </div>
      </div>

      <div class="header-actions">
        <button
          @click="toggleTheme"
          class="theme-btn"
          :title="isDark() ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
          aria-label="Cambiar tema"
        >
          <i :class="isDark() ? 'fas fa-sun' : 'fas fa-moon'"></i>
        </button>

        <button v-if="authStore.user" @click="handleGoProfile" class="user-menu" aria-label="Ir a mi perfil">
          <span class="avatar-modern">{{ authStore.fullName.charAt(0).toUpperCase() }}</span>
          <span class="user-info">
            <span class="user-name">{{ authStore.fullName }}</span>
            <span class="user-role">{{ authStore.userRole }}</span>
          </span>
          <i class="fas fa-chevron-down user-chevron"></i>
        </button>

        <button @click="handleLogout" class="btn-accent-modern logout-btn" aria-label="Cerrar sesión">
          <i class="fas fa-sign-out-alt"></i>
          <span class="logout-text">Cerrar Sesión</span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: var(--color-header-bg);
  border-bottom: 1px solid var(--color-header-border);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: 64px;
  width: 100%;
  max-width: 100vw;
  overflow: hidden;
  box-sizing: border-box;
}

.header-content {
  height: 100%;
  width: 100%;
  max-width: 100%;
  padding: 0 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  box-sizing: border-box;
  overflow: hidden;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  user-select: none;
  flex-shrink: 0;
}

.brand-logo {
  width: 34px;
  height: 34px;
  object-fit: contain;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.brand-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-header-text);
  letter-spacing: -0.01em;
}

.brand-subtitle {
  margin-top: 0.15rem;
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.75);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.brand-title,
.brand-subtitle {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  flex-shrink: 0;
}

.theme-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.08);
  color: var(--color-header-text);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-base);
  flex-shrink: 0;
}

.theme-btn:hover {
  background: rgba(255, 255, 255, 0.16);
}

.theme-btn i {
  font-size: 1.125rem;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  min-width: 200px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.25rem 0.625rem 0.25rem 0.375rem;
  color: var(--color-header-text);
  cursor: pointer;
  transition: var(--transition-base);
}

.user-menu:hover {
  border-color: rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.1);
}

.avatar-modern {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--color-gradient-panel);
  color: white;
  font-weight: 800;
  font-size: 1rem;
  flex-shrink: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  flex: 1;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-header-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 140px;
}

.user-role {
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.7);
  text-transform: capitalize;
  letter-spacing: 0.03em;
  white-space: nowrap;
}

.user-chevron {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.6rem;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.9rem;
  border-radius: var(--border-radius);
  border: none;
  color: var(--color-text-inverse);
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 600;
  transition: var(--transition-base);
  flex-shrink: 0;
  min-height: 40px;
}

.logout-btn:hover {
  filter: brightness(0.92);
}

.logout-btn i {
  font-size: 0.95rem;
}

@media (max-width: 1024px) {
  .app-header {
    left: 60px;
    width: calc(100% - 60px);
  }

  .header-content {
    padding: 0 0.75rem;
  }

  .user-name {
    max-width: 110px;
  }
}

@media (max-width: 768px) {
  .app-header {
    height: 60px;
    left: 56px;
    width: calc(100% - 56px);
  }

  .brand-subtitle,
  .user-info,
  .user-chevron,
  .logout-text {
    display: none;
  }

  .brand-copy {
    max-width: 140px;
  }

  .user-menu,
  .logout-btn {
    min-width: 0;
    padding: 0.25rem;
    width: 36px;
    height: 36px;
    justify-content: center;
    border-radius: 50%;
  }

  .theme-btn {
    width: 36px;
    height: 36px;
  }
}

@media (max-width: 480px) {
  .app-header {
    left: 52px;
    width: calc(100% - 52px);
  }

  .header-content {
    gap: 0.375rem;
    padding: 0 0.5rem;
  }

  .brand-copy {
    max-width: 100px;
  }

  .brand-title {
    font-size: 0.85rem;
  }

  .theme-btn,
  .user-menu,
  .logout-btn {
    width: 32px;
    height: 32px;
  }

  .theme-btn i,
  .user-menu i,
  .logout-btn i {
    font-size: 0.85rem;
  }
}
</style>
