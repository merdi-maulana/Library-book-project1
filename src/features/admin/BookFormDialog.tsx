import { useState, useRef } from "react";
import { Upload, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCreateBook, useUpdateBook, useCategories } from "@/hooks/useBooks";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import { toast } from "sonner";
import type { Author } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  // If provided → edit mode
  book?: any;
}

function useAuthors() {
  return useQuery({
    queryKey: ["authors"],
    queryFn: async () => {
      const { data } = await api.get("/authors");
      return data.data.authors as Author[];
    },
  });
}

export default function BookFormDialog({ open, onClose, book }: Props) {
  const isEdit = !!book;
  const { data: categories = [] } = useCategories();
  const { data: authors = [] } = useAuthors();
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();

  const [title, setTitle] = useState(book?.title ?? "");
  const [description, setDescription] = useState(book?.description ?? "");
  const [isbn, setIsbn] = useState(book?.isbn ?? "");
  const [publishedYear, setPublishedYear] = useState(
    book?.publishedYear ?? new Date().getFullYear(),
  );
  const [totalCopies, setTotalCopies] = useState(book?.totalCopies ?? 1);
  const [categoryId, setCategoryId] = useState(book?.categoryId ?? "");
  const [authorId, setAuthorId] = useState(book?.authorId ?? "");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>(
    book?.coverImage ?? "",
  );
  const fileRef = useRef<HTMLInputElement>(null);

  const isPending = createBook.isPending || updateBook.isPending;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCoverFile(f);
    setCoverPreview(URL.createObjectURL(f));
  };

  const handleSubmit = () => {
    if (!title || !categoryId || !authorId) {
      toast.error("Title, category, and author are required.");
      return;
    }
    const fd = new FormData();
    fd.append("title", title);
    fd.append("description", description);
    fd.append("isbn", isbn);
    fd.append("publishedYear", String(publishedYear));
    fd.append("totalCopies", String(totalCopies));
    fd.append("categoryId", String(categoryId));
    fd.append("authorId", String(authorId));
    if (coverFile) fd.append("coverImage", coverFile);

    if (isEdit) {
      updateBook.mutate(
        { id: book.id, formData: fd },
        {
          onSuccess: () => {
            toast.success("Book updated!");
            onClose();
          },
          onError: (err: any) =>
            toast.error(err?.response?.data?.message ?? "Update failed"),
        },
      );
    } else {
      createBook.mutate(fd, {
        onSuccess: () => {
          toast.success("Book added!");
          onClose();
        },
        onError: (err: any) =>
          toast.error(err?.response?.data?.message ?? "Create failed"),
      });
    }
  };

  const labelCls = "text-sm font-medium";
  const inputCls =
    "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Book" : "Add Book"}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {/* Cover upload */}
          <div className="flex flex-col gap-1.5">
            <p className={labelCls}>Cover Image</p>
            <div
              className="relative w-full h-40 rounded-xl border-2 border-dashed border-neutral-200 flex items-center justify-center cursor-pointer overflow-hidden bg-neutral-50"
              onClick={() => fileRef.current?.click()}
            >
              {coverPreview ? (
                <img src={coverPreview} className="h-full object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-neutral-400">
                  <Upload className="w-6 h-6" />
                  <span className="text-xs">Click to upload cover</span>
                </div>
              )}
              {coverPreview && (
                <button
                  className="absolute top-1 right-1 bg-white rounded-full p-0.5 shadow"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCoverPreview("");
                    setCoverFile(null);
                  }}
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFile}
            />
          </div>

          <Field
            label="Title"
            value={title}
            onChange={setTitle}
            placeholder="Book title"
          />
          <Field
            label="Description"
            value={description}
            onChange={setDescription}
            placeholder="Synopsis..."
            textarea
          />
          <Field
            label="ISBN"
            value={isbn}
            onChange={setIsbn}
            placeholder="ISBN"
          />

          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Year"
              value={String(publishedYear)}
              onChange={(v) => setPublishedYear(Number(v))}
              type="number"
            />
            <Field
              label="Total Copies"
              value={String(totalCopies)}
              onChange={(v) => setTotalCopies(Number(v))}
              type="number"
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1.5">
            <p className={labelCls}>Category</p>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputCls}
            >
              <option value="">Select category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Author */}
          <div className="flex flex-col gap-1.5">
            <p className={labelCls}>Author</p>
            <select
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              className={inputCls}
            >
              <option value="">Select author…</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold"
            onClick={handleSubmit}
            disabled={isPending}
          >
            {isPending ? "Saving…" : isEdit ? "Update" : "Add Book"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  textarea,
  type,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  textarea?: boolean;
  type?: string;
}) {
  const cls =
    "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm font-medium">{label}</p>
      {textarea ? (
        <textarea
          className={cls + " resize-none"}
          rows={3}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className={cls}
          type={type ?? "text"}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
