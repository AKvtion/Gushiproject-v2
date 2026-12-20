const registrationFlag = String(import.meta.env.VITE_ENABLE_ADMIN_REGISTRATION || 'false')
  .trim()
  .toLowerCase()

export const adminRegistrationEnabled = ['true', '1', 'yes'].includes(registrationFlag)
