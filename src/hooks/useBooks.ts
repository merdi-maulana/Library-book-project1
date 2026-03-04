import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/api/axios";
import type {
  Book,
  Category,
  Review,
  AuthorBooks,
  Author,
  User,
  Loan,
  LoanStatus,
  UserReview,
  Cart,
} from "@/types";

const LIMIT = 10;

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await api.get("/categories");
      return data.data.categories as Category[];
    },
  });
}

export function useBookDetail(id?: string) {
  return useQuery({
    queryKey: ["book", id],
    queryFn: async () => {
      const { data } = await api.get(`/books/${id}`);
      return data.data as Book;
    },
    enabled: !!id,
  });
}

export function useReviews(bookId?: string) {
  return useQuery({
    queryKey: ["reviews", bookId],
    queryFn: async () => {
      const { data } = await api.get(`/reviews/book/${bookId}`);
      return data.data.reviews as Review[];
    },
    enabled: !!bookId,
  });
}

export function useRelatedBooks(categoryId?: number) {
  return useQuery({
    queryKey: ["relatedBooks", categoryId],
    queryFn: async () => {
      const { data } = await api.get(`/books/recommend`, {
        params: { by: "popular", categoryId, limit: 8 },
      });
      return data.data.books as Book[];
    },
    enabled: !!categoryId,
  });
}

export function useBooks() {
  return useInfiniteQuery({
    queryKey: ["books", "recommend"],
    queryFn: async ({ pageParam = 1 }) => {
      const params: Record<string, any> = {
        page: pageParam,
        limit: LIMIT,
        by: "popular",
      };
      const { data } = await api.get(`/books/recommend`, { params });
      return data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.data.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
  });
}

export function useSearchBooks(q: string) {
  return useQuery({
    queryKey: ["books", "search", q],
    queryFn: async () => {
      const { data } = await api.get("/books", { params: { q, limit: 50 } });
      return data.data as { books: Book[]; pagination: any };
    },
    enabled: q.length > 0,
  });
}

export function useAuthorBooks(id?: string) {
  return useQuery({
    queryKey: ["author", id],
    queryFn: async () => {
      const { data } = await api.get(`/authors/${id}/books`);
      return data.data as AuthorBooks;
    },
    enabled: !!id,
  });
}

export function usePopularAuthors(limit = 4) {
  return useQuery({
    queryKey: ["authors", "popular", limit],
    queryFn: async () => {
      const { data } = await api.get(`/authors/popular?limit=${limit}`);
      return data.data.authors as Author[];
    },
  });
}

interface UseCategoryBooksParams {
  selectedCategoryIds: number[];
  selectedRatings: number[];
}

export function useCategoryBooks({
  selectedCategoryIds,
  selectedRatings,
}: UseCategoryBooksParams) {
  return useInfiniteQuery({
    queryKey: ["books", "category", selectedCategoryIds, selectedRatings],
    queryFn: async ({ pageParam = 1 }) => {
      const params: Record<string, any> = { page: pageParam, limit: LIMIT };
      if (selectedCategoryIds.length === 1) {
        params.categoryId = selectedCategoryIds[0];
      }
      if (selectedRatings.length > 0) {
        params.minRating = Math.min(...selectedRatings);
      }
      const { data } = await api.get(`/books`, { params });
      return data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.data.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
  });
}

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data } = await api.get("/me");
      return data.data.profile as User;
    },
    enabled: !!localStorage.getItem("token"),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.patch("/me", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useMyLoans(status?: LoanStatus | "ALL") {
  return useQuery({
    queryKey: ["myLoans", status],
    queryFn: async () => {
      const params: Record<string, any> = { limit: 50 };
      if (status && status !== "ALL") params.status = status;
      const { data } = await api.get("/me/loans", { params });
      return data.data as { loans: Loan[]; pagination: any };
    },
    enabled: !!localStorage.getItem("token"),
  });
}

export function useMyReviews(q?: string) {
  return useQuery({
    queryKey: ["myReviews", q],
    queryFn: async () => {
      const params: Record<string, any> = { limit: 50 };
      if (q) params.q = q;
      const { data } = await api.get("/me/reviews", { params });
      return data.data as { reviews: UserReview[]; pagination: any };
    },
    enabled: !!localStorage.getItem("token"),
  });
}

export function useReturnLoan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (loanId: number) => {
      const { data } = await api.patch(`/loans/${loanId}/return`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myLoans"] });
    },
  });
}

export function useSubmitReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      bookId: number;
      star: number;
      comment: string;
    }) => {
      const { data } = await api.post("/reviews", body);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myReviews"] });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
  });
}

// ── Cart hooks ────────────────────────────────────────────────────────────────

export function useCart() {
  return useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const { data } = await api.get("/cart");
      return data.data as Cart;
    },
    enabled: !!localStorage.getItem("token"),
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: number) => {
      const { data } = await api.post("/cart/items", { bookId });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: number) => {
      const { data } = await api.delete(`/cart/items/${itemId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.delete("/cart");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

// ── Admin hooks ────────────────────────────────────────────────────────────────

export function useAdminLoans(params: {
  status?: string;
  q?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: ["adminLoans", params],
    queryFn: async () => {
      const { data } = await api.get("/admin/loans", {
        params: { limit: 20, ...params },
      });
      return data.data as { loans: any[]; pagination: any };
    },
    enabled: !!localStorage.getItem("token"),
  });
}

export function useAdminUsers(params: { q?: string; page?: number }) {
  return useQuery({
    queryKey: ["adminUsers", params],
    queryFn: async () => {
      const { data } = await api.get("/admin/users", {
        params: { limit: 10, ...params },
      });
      return data.data as { users: any[]; pagination: any };
    },
    enabled: !!localStorage.getItem("token"),
  });
}

export function useAdminBooks(params: {
  status?: string;
  q?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: ["adminBooks", params],
    queryFn: async () => {
      const { data } = await api.get("/admin/books", {
        params: { limit: 20, ...params },
      });
      return data.data as { books: any[]; pagination: any };
    },
    enabled: !!localStorage.getItem("token"),
  });
}

export function useDeleteBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: number) => {
      const { data } = await api.delete(`/books/${bookId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminBooks"] });
      queryClient.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post("/books", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminBooks"] });
    },
  });
}

export function useUpdateBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      formData,
    }: {
      id: number;
      formData: FormData;
    }) => {
      const { data } = await api.put(`/books/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminBooks"] });
      queryClient.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useAdminUpdateLoan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const { data } = await api.patch(`/admin/loans/${id}`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminLoans"] });
    },
  });
}
