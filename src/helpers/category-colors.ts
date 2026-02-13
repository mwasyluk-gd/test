export const getCategoryColor = (
  category: string,
): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
  switch (category.toLowerCase()) {
    case 'validación':
      return 'warning';
    case 'sistema':
      return 'error';
    case 'autorización':
      return 'info';
    case 'negocio':
      return 'success';
    default:
      return 'default';
  }
};
