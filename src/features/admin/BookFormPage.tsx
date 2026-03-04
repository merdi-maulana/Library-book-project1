import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Upload, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCategories, useCreateBook, useUpdateBook } from "@/hooks/useBooks";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import { toast } from "sonner";
import type { Author } from "@/types";

function useAuthors() {
  return useQuery({
    queryKey: ["authors"],
    queryFn: async () => {
      const { data } = await api.get("/authors");
      return data.data.authors as Author[];
    },
  });
}

function useBookById(id?: string) {
  return useQuery({
    queryKey: ["adminBookDetail", id],
    queryFn: async () => {
      const { data } = await api.get(`/books/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
}

const inputCls =
  "w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition";

export default function BookFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;

  const { data: categories = [] } = useCategories();
  const { data: authors = [] } = useAuthors();
  const { data: existingBook, isLoading: bookLoading } = useBookById(id);
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();

  const [title, setTitle] = useState("");
  const [authorId, setAuthorId] = useState<number | "">("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [pages, setPages] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Pre-fill form when editing
  useEffect(() => {
    if (existingBook) {
      setTitle(existingBook.title ?? "");
      setAuthorId(existingBook.authorId ?? "");
      setCategoryId(existingBook.categoryId ?? "");
      setPages(existingBook.totalCopies ?? "");
      setDescription(existingBook.description ?? "");
      setCoverPreview(existingBook.coverImage ?? "");
    }
  }, [existingBook]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleSave = () => {
    if (!title || !authorId || !categoryId) {
      toast.error("Title, author, and category are required.");
      return;
    }
    const fd = new FormData();
    fd.append("title", title);
    fd.append("description", description);
    fd.append("authorId", String(authorId));
    fd.append("categoryId", String(categoryId));
    if (pages) fd.append("totalCopies", String(pages));
    if (coverFile) fd.append("coverImage", coverFile);

    if (isEdit) {
      updateBook.mutate(
        { id: Number(id), formData: fd },
        {
          onSuccess: () => {
            toast.success("Book updated!");
            navigate("/admin");
          },
          onError: (err: any) =>
            toast.error(err?.response?.data?.message ?? "Update failed"),
        },
      );
    } else {
      createBook.mutate(fd, {
        onSuccess: () => {
          toast.success("Book added!");
          navigate("/admin");
        },
        onError: (err: any) =>
          toast.error(err?.response?.data?.message ?? "Create failed"),
      });
    }
  };

  const isPending = createBook.isPending || updateBook.isPending;

  if (isEdit && bookLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-1 -ml-1 rounded-full hover:bg-neutral-100 transition"
        >
          <ArrowLeft className="w-5 h-5 text-neutral-700" />
        </button>
        <h1 className="text-xl font-bold">
          {isEdit ? "Edit Book" : "Add Book"}
        </h1>
      </div>

      {/* Title */}
      <FormField label="Title">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder=""
          className={inputCls}
        />
      </FormField>

      {/* Author dropdown styled as text-like */}
      <FormField label="Author">
        <div className="relative">
          <select
            value={authorId}
            onChange={(e) => setAuthorId(Number(e.target.value))}
            className={inputCls + " appearance-none pr-10 cursor-pointer"}
          >
            <option value="">Select Author</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 text-xs">
            ▼
          </span>
        </div>
      </FormField>

      {/* Category */}
      <FormField label="Category">
        <div className="relative">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            className={inputCls + " appearance-none pr-10 cursor-pointer"}
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 text-xs">
            ▼
          </span>
        </div>
      </FormField>

      {/* Number of Pages (using totalCopies as proxy) */}
      <FormField label="Number of Pages">
        <input
          type="number"
          value={pages}
          onChange={(e) =>
            setPages(e.target.value === "" ? "" : Number(e.target.value))
          }
          className={inputCls}
          min={1}
        />
      </FormField>

      {/* Description */}
      <FormField label="Description">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          className={inputCls + " resize-none"}
        />
      </FormField>

      {/* Cover Image */}
      <FormField label="Cover Image">
        {coverPreview ? (
          /* Edit mode: show image with Change / Delete buttons */
          <div className="flex flex-col gap-3 items-center">
            <div className="w-full rounded-2xl border border-neutral-200 bg-neutral-50 flex items-center justify-center p-4 min-h-48">
              <img
                src={coverPreview}
                alt="cover"
                className="max-h-56 object-contain rounded-xl"
              />
            </div>
            <div className="flex gap-3 w-full">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 rounded-full border border-neutral-300 py-2.5 text-sm font-medium hover:bg-neutral-50 transition"
              >
                <Upload className="w-4 h-4" />
                Change Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setCoverPreview("");
                  setCoverFile(null);
                }}
                className="flex-1 flex items-center justify-center gap-2 rounded-full border border-red-200 text-red-500 py-2.5 text-sm font-medium hover:bg-red-50 transition"
              >
                <Trash2 className="w-4 h-4" />
                Delete Image
              </button>
            </div>
            <p className="text-xs text-neutral-400">PNG or JPG (max. 5mb)</p>
          </div>
        ) : (
          /* Add mode: dashed drop zone */
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`w-full rounded-2xl border-2 border-dashed ${
              isDragging
                ? "border-blue-400 bg-blue-50"
                : "border-neutral-300 bg-white"
            } flex flex-col items-center justify-center gap-2 py-10 cursor-pointer transition`}
          >
            <div className="w-10 h-10 rounded-xl border border-neutral-200 bg-white flex items-center justify-center shadow-sm">
              <Upload className="w-5 h-5 text-neutral-600" />
            </div>
            <p className="text-sm">
              <span className="text-blue-600 font-medium">Click to upload</span>
              <span className="text-neutral-500"> or drag and drop</span>
            </p>
            <p className="text-xs text-neutral-400">PNG or JPG (max. 5mb)</p>
          </div>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = "";
          }}
        />
      </FormField>

      {/* Save */}
      <Button
        className="w-full rounded-full font-bold bg-blue-600 hover:bg-blue-700 text-white h-14 text-base"
        onClick={handleSave}
        disabled={isPending}
      >
        {isPending ? "Saving…" : "Save"}
      </Button>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold text-neutral-800">{label}</p>
      {children}
    </div>
  );
}
