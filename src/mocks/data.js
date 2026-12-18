export const genres = [
  { id: 'ficcion', name: 'Ficción' },
  { id: 'ciencia-ficcion', name: 'Ciencia ficción' },
  { id: 'poesia', name: 'Poesía' },
  { id: 'historia', name: 'Historia' },
];
const titles = [
  ['Cien años de soledad', 'Gabriel García Márquez', 'ficcion', 2],
  ['La casa de los espíritus', 'Isabel Allende', 'ficcion', 4],
  ['Orgullo y prejuicio', 'Jane Austen', 'ficcion', 3],
  ['Don Quijote de la Mancha', 'Miguel de Cervantes', 'ficcion', 2],
  ['Pedro Páramo', 'Juan Rulfo', 'ficcion', 3],
  ['Rayuela', 'Julio Cortázar', 'ficcion', 2],
  ['El principito', 'Antoine de Saint-Exupéry', 'ficcion', 5],
  ['La tregua', 'Mario Benedetti', 'ficcion', 2],
  ['El túnel', 'Ernesto Sabato', 'ficcion', 2],
  ['La metamorfosis', 'Franz Kafka', 'ficcion', 3],
  ['El extranjero', 'Albert Camus', 'ficcion', 2],
  ['Dune', 'Frank Herbert', 'ciencia-ficcion', 3],
  ['Fundación', 'Isaac Asimov', 'ciencia-ficcion', 2],
  ['Fahrenheit 451', 'Ray Bradbury', 'ciencia-ficcion', 4],
  ['Desolación', 'Gabriela Mistral', 'poesia', 3],
  ['Veinte poemas de amor y una canción desesperada', 'Pablo Neruda', 'poesia', 2],
  ['Historia de Chile', 'Colección de la biblioteca', 'historia', 2],
  ['Historia del mundo', 'Colección de la biblioteca', 'historia', 3],
];
function sampleIsbn(number) {
  const digits = `978000${String(number).padStart(6, '0')}`;
  const sum = [...digits].reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0);
  return digits + ((10 - sum % 10) % 10);
}
export const books = titles.map(([title, author, genreId, totalCopies], index) => ({ id: `b${index + 1}`, title, author, genreId, totalCopies, isbn: sampleIsbn(index + 1) }));
export const users = [
  { id: 'u1', name: 'Ana Torres' },
  { id: 'u2', name: 'Luis Rojas' },
  { id: 'u3', name: 'Camila Soto' },
  { id: 'u4', name: 'Diego Vera' },
];
export const loans = [
  { id: 'p1', bookId: 'b1', userId: 'u1', loanDate: '2026-12-01', dueDate: '2026-12-15', returnedOn: null },
  { id: 'p2', bookId: 'b1', userId: 'u2', loanDate: '2026-12-03', dueDate: '2026-12-17', returnedOn: null },
  { id: 'p3', bookId: 'b2', userId: 'u1', loanDate: '2026-12-05', dueDate: '2026-12-19', returnedOn: null },
  { id: 'p4', bookId: 'b12', userId: 'u3', loanDate: '2026-12-06', dueDate: '2026-12-20', returnedOn: null },
  { id: 'p5', bookId: 'b15', userId: 'u2', loanDate: '2026-12-07', dueDate: '2026-12-21', returnedOn: null },
  { id: 'p6', bookId: 'b3', userId: 'u1', loanDate: '2026-11-10', dueDate: '2026-11-24', returnedOn: '2026-11-22' },
  { id: 'p7', bookId: 'b13', userId: 'u3', loanDate: '2026-11-12', dueDate: '2026-11-26', returnedOn: '2026-11-25' },
];
