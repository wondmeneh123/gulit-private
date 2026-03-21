export const getPagination = (page = 1, limit = 20) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  return { safePage, safeLimit, offset: (safePage - 1) * safeLimit };
};
