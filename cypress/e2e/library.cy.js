describe('Biblioteca Lecturas para Todos', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.contains('h2', 'Cien años de soledad').should('be.visible');
  });
  it('limita el catálogo por género y conserva la selección al navegar', () => {
    cy.get('main article').should('have.length', 10);
    cy.contains('10 de 11 libros').should('be.visible');
    cy.contains('h2', 'Cien años de soledad').closest('article').should('contain', '0 disponibles').and('contain', '2 prestadas').and('contain', 'Ana Torres').and('contain', 'ISBN');
    cy.get('select').select('ciencia-ficcion');
    cy.get('main article').should('have.length', 3);
    cy.contains('h2', 'Dune').should('be.visible');
    cy.get('select').select('poesia');
    cy.get('main article').should('have.length', 2);
    cy.contains('nav a', 'Usuarios y préstamos').click();
    cy.get('main article').should('have.length', 4);
    cy.contains('nav a', 'Catálogo').click();
    cy.get('select').should('have.value', 'poesia');
    cy.get('main article').should('have.length', 2);
  });
  it('relaciona los libros, sus prestatarios y el historial de cada usuario', () => {
    cy.contains('h2', 'Cien años de soledad').closest('article').contains('a', 'Ver libro y préstamos').click();
    cy.contains('h1', 'Cien años de soledad').should('be.visible');
    cy.contains('Fecha de préstamo').should('be.visible');
    cy.contains('01-12-2026').should('be.visible');
    cy.contains('a', 'Ana Torres').click();
    cy.contains('h1', 'Ana Torres').should('be.visible');
    cy.get('main article').should('have.length', 3);
    cy.contains('a', 'Orgullo y prejuicio').closest('article').should('contain', 'Devuelto').and('contain', '22-11-2026').and('contain', 'ISBN');
    cy.contains('a', 'Orgullo y prejuicio').click();
    cy.contains('Este libro no tiene préstamos vigentes').should('be.visible');
    cy.contains('a', 'Todos los libros').click();
    cy.get('main article').should('have.length', 10);
  });
  it('consulta usuarios sin préstamos y adapta la interfaz al teléfono', () => {
    cy.viewport(390, 844);
    cy.contains('nav a', 'Usuarios y préstamos').click();
    cy.contains('h2', 'Diego Vera').closest('article').contains('a', 'Ver préstamos').click();
    cy.contains('Este usuario no tiene préstamos registrados').should('be.visible');
    cy.document().then(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(390));
    cy.contains('a', 'Todos los usuarios').click();
    cy.get('main article').should('have.length', 4);
    cy.screenshot('usuarios-movil', { capture: 'fullPage' });
  });
  it('permite reintentar una petición REST fallida', () => {
    cy.window().then(win => {
      const { worker, http, HttpResponse } = win.msw;
      worker.use(http.get('*/api/books', () => HttpResponse.json({ message: 'Error temporal' }, { status: 503 }), { once: true }));
    });
    cy.get('select').select('historia');
    cy.get('[role="alert"]').should('be.visible');
    cy.contains('button', 'Reintentar').click();
    cy.contains('h2', 'Historia de Chile').should('be.visible');
    cy.get('main article').should('have.length', 2);
  });
  it('permite reintentar una consulta GraphQL fallida', () => {
    cy.window().then(win => {
      const { worker, http, HttpResponse } = win.msw;
      worker.use(http.post('*/graphql', () => HttpResponse.json({ errors: [{ message: 'Error temporal' }] }, { status: 503 }), { once: true }));
    });
    cy.contains('h2', 'Cien años de soledad').closest('article').contains('a', 'Ver libro y préstamos').click();
    cy.get('[role="alert"]').should('be.visible');
    cy.contains('button', 'Reintentar').click();
    cy.contains('h1', 'Cien años de soledad').should('be.visible');
  });
  it('ofrece una salida para libros, usuarios y rutas inexistentes', () => {
    cy.visit('/#/libros/inexistente');
    cy.contains('h1', 'Libro no encontrado').should('be.visible');
    cy.contains('a', 'Volver al catálogo').click();
    cy.contains('h2', 'Cien años de soledad').should('be.visible');
    cy.visit('/#/usuarios/inexistente');
    cy.contains('h1', 'Usuario no encontrado').should('be.visible');
    cy.visit('/#/ruta-inexistente');
    cy.contains('h1', 'Esta página no existe').should('be.visible');
  });
});
