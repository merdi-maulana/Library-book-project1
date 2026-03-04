export interface Review {
  id: number;
  star: number;
  comment: string;
  userId: number;
  bookId: number;
  user?: User;
  book?: Book;
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: number;
  profilePhoto: string;
  role: "USER" | "ADMIN";
}

export interface Book {
  id: number;
  title: string;
  description: string;
  isbn: string;
  publishedYear: number;
  coverImage: string;
  rating: number;
  reviewCount: number;
  totalCopies: number;
  availableCopies: number;
  borrowCount: number;
  authorId: number;
  categoryId: number;
  createdAt: string;
  updatedAt: string;
  author: Author;
  category: Category;
  reviews?: Review[];
}

export interface AuthorBooks {
  author: Author;
  bookCount: number;
  books: Book[];
  pagination: Pagination;
}

export interface Author {
  id: number;
  name: string;
  bio?: string;
  createdAt?: string;
  updatedAt?: string;
  bookCount?: number;
  accumulatedScore?: number;
}

export interface Category {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface IListCategory {
  name: string;
  icon: string;
}

export type LoanStatus = "BORROWED" | "LATE" | "RETURNED";

export interface Loan {
  id: number;
  userId: number;
  bookId: number;
  status: LoanStatus;
  borrowedAt: string;
  dueDate: string;
  returnedAt: string | null;
  durationDays: number;
  book: Book;
}

export interface UserReview {
  id: number;
  star: number;
  comment: string;
  createdAt: string;
  book: Book;
}

export interface CartItem {
  id: number;
  cartId: number;
  bookId: number;
  book: Book;
}

export interface Cart {
  id: number;
  userId: number;
  items: CartItem[];
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string | number;
  role: "USER" | "ADMIN";
  createdAt: string;
}

export interface AdminLoan {
  id: number;
  status: LoanStatus;
  borrowedAt: string;
  dueAt: string;
  durationDays: number;
  book: Book;
  borrower: {
    id: number;
    name: string;
    email: string;
  };
}
