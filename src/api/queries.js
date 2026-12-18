import { gql } from '@apollo/client';
export const GET_BOOK = gql`
  query GetBook($id: ID!) {
    book(id: $id) {
      id title author isbn genre totalCopies borrowedCopies availableCopies
      currentLoans { id loanDate dueDate user { id name } }
    }
  }
`;
export const GET_USER = gql`
  query GetUser($id: ID!) {
    user(id: $id) {
      id name activeLoans totalLoans
      loans { id loanDate dueDate returnedOn book { id title author isbn } }
    }
  }
`;
