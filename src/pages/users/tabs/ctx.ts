// Lo que necesita cada tab para ejecutar una acción administrativa. `userId` es
// el id YA RESUELTO (los POST de mutación lo exigen; puede ser null si solo
// cargó el perfil por email y falló /subscription).
export interface UserActionCtx {
  token: string | null
  userId: string | null
  email: string
}
