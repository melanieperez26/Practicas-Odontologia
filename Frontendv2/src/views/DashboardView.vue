<template>
  <section class="dashboard-page">
    <div class="dashboard-container">
      <header class="welcome-banner">
        <div class="welcome-copy">
          <p class="eyebrow">Sistema de gestión odontológica</p>
          <h1>¡Hola, {{ firstName }}!</h1>
          <p>Bienvenido a tu espacio de trabajo. ¿Qué necesitas hacer hoy?</p>
        </div>
        <div class="welcome-mark" aria-hidden="true">
          <i class="fas fa-tooth"></i>
        </div>
      </header>

      <section class="quick-access" aria-labelledby="quick-access-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Acceso rápido</p>
            <h2 id="quick-access-title">Continúa con tu trabajo</h2>
          </div>
          <span class="role-pill">{{ authStore.userRole || 'Usuario' }}</span>
        </div>

        <div class="quick-links">
          <RouterLink to="/estudiantes/pacientes" class="quick-link">
            <span class="link-icon patients-icon"><i class="fas fa-user-injured"></i></span>
            <span class="link-copy">
              <strong>Pacientes</strong>
              <span>Consulta y gestiona la información de tus pacientes.</span>
            </span>
            <i class="fas fa-arrow-right link-arrow" aria-hidden="true"></i>
          </RouterLink>

          <RouterLink to="/estudiantes/agenda" class="quick-link">
            <span class="link-icon agenda-icon"><i class="fas fa-calendar-check"></i></span>
            <span class="link-copy">
              <strong>Agenda clínica</strong>
              <span>Revisa y organiza tus citas.</span>
            </span>
            <i class="fas fa-arrow-right link-arrow" aria-hidden="true"></i>
          </RouterLink>

          <RouterLink to="/perfil" class="quick-link">
            <span class="link-icon profile-icon"><i class="fas fa-user-edit"></i></span>
            <span class="link-copy">
              <strong>Mi perfil</strong>
              <span>Mantén actualizados tus datos personales.</span>
            </span>
            <i class="fas fa-arrow-right link-arrow" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </section>

      <section class="account-card" aria-labelledby="account-title">
        <div class="account-heading">
          <div class="account-avatar" aria-hidden="true">
            <i class="fas fa-user"></i>
          </div>
          <div>
            <p class="eyebrow">Tu cuenta</p>
            <h2 id="account-title">{{ authStore.fullName || 'Usuario' }}</h2>
          </div>
        </div>

        <div class="account-details">
          <div class="detail-item">
            <span class="detail-label"><i class="fas fa-envelope"></i> Correo electrónico</span>
            <span class="detail-value">{{ authStore.user?.email || 'No disponible' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label"><i class="fas fa-id-badge"></i> Rol</span>
            <span class="detail-value">{{ authStore.userRole || 'No disponible' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label"><i class="fas fa-hashtag"></i> Identificador</span>
            <span class="detail-value">{{ authStore.user?.id || 'No disponible' }}</span>
          </div>
        </div>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const firstName = computed(() => authStore.user?.nombre?.trim().split(/\s+/)[0] || 'bienvenido')
</script>

<style scoped>
.dashboard-page {
  min-height: 100%;
  padding: clamp(1rem, 3vw, 2.5rem);
  background:
    radial-gradient(ellipse at top right, color-mix(in srgb, var(--color-primary) 7%, transparent), transparent 34rem),
    var(--color-background);
}

.dashboard-container {
  display: grid;
  gap: clamp(1.5rem, 3vw, 2.25rem);
  width: min(100%, 1120px);
  margin: 0 auto;
}

.welcome-banner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  min-height: 220px;
  padding: clamp(1.5rem, 4vw, 3rem);
  overflow: hidden;
  color: #fff;
  background: linear-gradient(120deg, var(--color-primary-dark), var(--color-primary) 65%, var(--color-primary-light));
  border-radius: 1.25rem;
  box-shadow: var(--shadow-md);
}

[data-theme='dark'] .welcome-banner {
  background: linear-gradient(
    120deg,
    var(--color-primary-dark),
    var(--btn-primary-bg),
    var(--btn-primary-hover)
  );
}

.welcome-banner::after {
  position: absolute;
  right: 9rem;
  bottom: -7rem;
  width: 18rem;
  height: 18rem;
  border: 1px solid rgb(255 255 255 / 14%);
  border-radius: 50%;
  content: '';
}

.welcome-copy {
  position: relative;
  z-index: 1;
  max-width: 650px;
}

.eyebrow {
  margin: 0 0 0.45rem;
  color: var(--color-text-secondary);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.welcome-copy .eyebrow {
  color: rgb(255 255 255 / 78%);
}

.welcome-copy h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3rem);
  letter-spacing: -0.04em;
  line-height: 1.12;
}

.welcome-copy > p:last-child {
  margin: 0.85rem 0 0;
  color: rgb(255 255 255 / 86%);
  font-size: 1rem;
}

.welcome-mark {
  position: relative;
  z-index: 1;
  display: grid;
  width: clamp(5rem, 12vw, 8rem);
  aspect-ratio: 1;
  flex: 0 0 auto;
  place-items: center;
  color: #fff;
  background: rgb(255 255 255 / 13%);
  border: 1px solid rgb(255 255 255 / 25%);
  border-radius: 50%;
  font-size: clamp(2.5rem, 6vw, 4rem);
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.section-heading h2,
.account-heading h2 {
  margin: 0;
  color: var(--color-text-primary);
  font-size: clamp(1.2rem, 2vw, 1.5rem);
}

.role-pill {
  padding: 0.45rem 0.8rem;
  color: var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface));
  border: 1px solid color-mix(in srgb, var(--color-primary) 20%, var(--color-border));
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.quick-links {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.quick-link {
  display: flex;
  min-height: 142px;
  align-items: flex-start;
  gap: 0.9rem;
  padding: 1.25rem;
  color: inherit;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-sm);
  text-decoration: none;
  transition:
    transform 180ms ease,
    border-color 180ms ease,
    box-shadow 180ms ease;
}

.quick-link:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--color-primary) 45%, var(--color-border));
  box-shadow: var(--shadow-md);
}

.quick-link:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--color-primary) 55%, white);
  outline-offset: 3px;
}

.link-icon {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 0.8rem;
  font-size: 1.1rem;
}

.patients-icon {
  color: #256c47;
  background: #e8f4ec;
}

.agenda-icon {
  color: #27628a;
  background: #e8f2f8;
}

.profile-icon {
  color: #8a5a18;
  background: #fbf1df;
}

.link-copy {
  display: grid;
  gap: 0.4rem;
  min-width: 0;
}

.link-copy strong {
  color: var(--color-text-primary);
  font-size: 1rem;
}

.link-copy > span {
  color: var(--color-text-secondary);
  font-size: 0.875rem;
  line-height: 1.5;
}

.link-arrow {
  margin: 0.15rem 0 0 auto;
  color: var(--color-primary);
  font-size: 0.9rem;
  transition: transform 180ms ease;
}

.quick-link:hover .link-arrow {
  transform: translateX(3px);
}

.account-card {
  padding: clamp(1.25rem, 3vw, 1.75rem);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-sm);
}

.account-heading {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--color-border-light);
}

.account-heading .eyebrow {
  margin-bottom: 0.2rem;
}

.account-avatar {
  display: grid;
  width: 48px;
  height: 48px;
  flex: 0 0 auto;
  place-items: center;
  color: var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface));
  border-radius: 50%;
  font-size: 1.15rem;
}

.account-details {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  padding-top: 1.25rem;
}

.detail-item {
  display: grid;
  gap: 0.4rem;
  min-width: 0;
}

.detail-label {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  color: var(--color-text-secondary);
  font-size: 0.8rem;
}

.detail-label i {
  color: var(--color-primary);
}

.detail-value {
  overflow-wrap: anywhere;
  color: var(--color-text-primary);
  font-size: 0.95rem;
  font-weight: 600;
}

@media (max-width: 800px) {
  .quick-links {
    grid-template-columns: 1fr;
  }

  .quick-link {
    min-height: auto;
  }
}

@media (max-width: 600px) {
  .welcome-banner {
    min-height: 190px;
    padding: 1.5rem;
  }

  .welcome-mark {
    width: 4.25rem;
    font-size: 2rem;
  }

  .welcome-banner::after {
    right: 1rem;
  }

  .account-details {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quick-link,
  .link-arrow {
    transition: none;
  }
}
</style>
