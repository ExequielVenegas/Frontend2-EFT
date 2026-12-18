import { buildSchema, GraphQLError } from 'graphql';
import { books, users } from './data.js';
import { bookDetail, userDetail } from './model.js';
export const schema = buildSchema(`
  type Book {
    id: ID!
    title: String!
    author: String!
    isbn: String!
    genre: String!
    totalCopies: Int!
    borrowedCopies: Int!
    availableCopies: Int!
    currentLoans: [Loan!]!
  }
  type User {
    id: ID!
    name: String!
    activeLoans: Int!
    totalLoans: Int!
    loans: [Loan!]!
  }
  type Loan {
    id: ID!
    loanDate: String!
    dueDate: String!
    returnedOn: String
    book: Book!
    user: User!
  }
  type Query {
    book(id: ID!): Book!
    user(id: ID!): User!
  }
`);
export const rootValue = {
  book({ id }) {
    const book = books.find(item => item.id === id);
    if (!book) throw new GraphQLError('El libro no existe.', { extensions: { code: 'NOT_FOUND' } });
    return bookDetail(book);
  },
  user({ id }) {
    const user = users.find(item => item.id === id);
    if (!user) throw new GraphQLError('El usuario no existe.', { extensions: { code: 'NOT_FOUND' } });
    return userDetail(user);
  },
};
