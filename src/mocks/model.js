import { books, users, loans, genres } from './data.js';
export function bookSummary(book) {
  const activeLoans = loans.filter(loan => loan.bookId === book.id && loan.returnedOn === null);
  const borrowedCopies = activeLoans.length;
  const borrowers = activeLoans.map(loan => users.find(user => user.id === loan.userId)).map(({ id, name }) => ({ id, name }));
  return { ...book, borrowers, genre: genres.find(genre => genre.id === book.genreId).name, borrowedCopies, availableCopies: book.totalCopies - borrowedCopies };
}
export function userSummary(user) {
  const history = loans.filter(loan => loan.userId === user.id);
  return { ...user, activeLoans: history.filter(loan => loan.returnedOn === null).length, totalLoans: history.length };
}
export function loanDetail(loan) {
  return { ...loan, user: () => userDetail(users.find(user => user.id === loan.userId)), book: () => bookDetail(books.find(book => book.id === loan.bookId)) };
}
export function bookDetail(book) {
  return { ...bookSummary(book), currentLoans: () => loans.filter(loan => loan.bookId === book.id && loan.returnedOn === null).map(loanDetail) };
}
export function userDetail(user) {
  return { ...userSummary(user), loans: () => loans.filter(loan => loan.userId === user.id).map(loanDetail) };
}
