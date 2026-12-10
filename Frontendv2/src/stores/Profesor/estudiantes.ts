/**
 * Store de Pinia para gestión de estudiantes
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { estudiantesService } from '@/services/Profesores/estudiantes.service'
import { getErrorMessage } from '@/utils/errorHandler'
import type { Usuario, PaginatedUsuarios } from '@/types/usuarios.types'

export const useEstudiantesStore = defineStore('estudiantes', () => {
  const estudiantes = ref<Usuario[]>([])
  const pagination = ref({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  })
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  /**
   * Obtener todos los estudiantes con filtros
   */
  async function fetchEstudiantes(filters?: { search?: string; activo?: boolean }) {
    isLoading.value = true
    error.value = null
    try {
      const response: PaginatedUsuarios = await estudiantesService.getAll(filters)
      estudiantes.value = response.data
      // El backend envía pagination en la raíz del objeto (total, page, limit, totalPages),
      // no dentro de un objeto anidado llamado 'pagination'.
      pagination.value = {
        total: response.total ?? 0,
        page: response.page ?? 1,
        limit: response.limit ?? 10,
        totalPages: response.totalPages ?? 0
      }
    } catch (err: unknown) {
      error.value = getErrorMessage(err) || 'Error al cargar estudiantes'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return {
    estudiantes,
    pagination,
    isLoading,
    error,
    fetchEstudiantes
  }
})
