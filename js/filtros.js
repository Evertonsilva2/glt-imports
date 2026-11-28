document.addEventListener('DOMContentLoaded', () => {
  const grid = document.querySelector('#catalogGrid');
  if (!grid) return;

  const pagination = document.querySelector('#catalogPagination');
  const clubFilter = document.querySelector('#clubFilter');
  const perPage = 24;
  let currentPage = Math.max(1, Number(new URLSearchParams(location.search).get('page')) || 1);

  const clubs = [...new Set(PRODUTOS.map(product => product.clube).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  clubFilter.innerHTML += clubs.map(club => `<option value="${club}">${club}</option>`).join('');

  const controls = [...document.querySelectorAll('[data-filter]')];
  const typeFilter = document.querySelector('[data-filter="tipo"]');
  const brandFilter = document.querySelector('[data-filter="marca"]');
  const clubGroup = clubFilter.closest('.filter-group');
  const defaultTypeOptions = typeFilter.innerHTML;
  const defaultBrandOptions = brandFilter.innerHTML;
  function adaptCategory() {
    const luxury = document.querySelector('#categoryFilter').value === 'Luxo';
    if (clubGroup) clubGroup.hidden = luxury;
    if (typeFilter && luxury) {
      const types = [...new Set(PRODUTOS.filter(p => p.categoria === 'Luxo').map(p => p.tipo).filter(Boolean))].sort((a,b) => a.localeCompare(b, 'pt-BR'));
      typeFilter.innerHTML = '<option value="">Todos</option>' + types.map(type => `<option value="${type}">${type}</option>`).join('');
    } else if (typeFilter) typeFilter.innerHTML = defaultTypeOptions;
    if (brandFilter && luxury) {
      const luxuryBrands = ['Lacoste','Hugo Boss','Armani','Calvin Klein','Tommy Hilfiger','Balenciaga','Moncler','Burberry','Prada','Gucci','Louis Vuitton','Versace','Emporio Armani','Ralph Lauren'];
      const brands = [...new Set([...luxuryBrands, ...PRODUTOS.filter(p => p.categoria === 'Luxo').map(p => p.marca).filter(Boolean)])].sort((a,b) => a.localeCompare(b, 'pt-BR'));
      brandFilter.innerHTML = '<option value="">Todas</option>' + brands.map(brand => `<option value="${brand}">${brand}</option>`).join('');
    } else if (brandFilter) brandFilter.innerHTML = defaultBrandOptions;
  }
  const initial = new URLSearchParams(location.search).get('cat');
  if (initial) document.querySelector('#categoryFilter').value = initial;
  adaptCategory();

  function filteredProducts() {
    const categoryOrder = { Camisas: 0, Chuteiras: 1, 'Tênis': 2, Luxo: 3, 'Acessórios': 4 };
    return PRODUTOS.filter(product => controls.every(control => {
      if (!control.value) return true;
      const value = product[control.dataset.filter];
      return Array.isArray(value) ? value.includes(control.value) : value === control.value;
    })).sort((a, b) => (categoryOrder[a.categoria] ?? 99) - (categoryOrder[b.categoria] ?? 99));
  }

  function draw() {
    const products = filteredProducts();
    const pages = Math.max(1, Math.ceil(products.length / perPage));
    currentPage = Math.min(currentPage, pages);
    const start = (currentPage - 1) * perPage;
    const visible = products.slice(start, start + perPage);
    grid.innerHTML = visible.length ? visible.map(GLT.card).join('') : '<div class="empty">Nenhum produto corresponde aos filtros.</div>';
    document.querySelector('#resultCount').textContent = `${products.length} PRODUTOS`;
    pagination.innerHTML = pages > 1 ? `
      <button data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>← ANTERIOR</button>
      <span>PÁGINA ${currentPage} DE ${pages}</span>
      <button data-page="${currentPage + 1}" ${currentPage === pages ? 'disabled' : ''}>PRÓXIMA →</button>` : '';
    const params = new URLSearchParams(location.search);
    if (currentPage > 1) params.set('page', currentPage); else params.delete('page');
    history.replaceState(null, '', `${location.pathname}${params.toString() ? `?${params}` : ''}`);
  }

  controls.forEach(control => control.addEventListener('change', () => { adaptCategory(); currentPage = 1; draw(); }));
  pagination.addEventListener('click', event => {
    const button = event.target.closest('[data-page]');
    if (!button || button.disabled) return;
    currentPage = Number(button.dataset.page);
    draw();
    grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  draw();
});
