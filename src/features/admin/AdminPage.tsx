import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import AdminBorrowedList from "./AdminBorrowedList";
import AdminUserList from "./AdminUserList";
import AdminBookList from "./AdminBookList";

export default function AdminPage() {
  return (
    <div>
      <Tabs defaultValue="borrowed">
        <TabsList className="w-full bg-white border-b border-neutral-100 rounded-none justify-start p-0 h-auto mb-4">
          <TabsTrigger
            value="borrowed"
            className="px-4 py-3 text-sm font-medium data-[state=active]:font-bold data-[state=active]:text-neutral-900 text-neutral-500 rounded-none"
          >
            Borrowed List
          </TabsTrigger>
          <TabsTrigger
            value="users"
            className="px-4 py-3 text-sm font-medium data-[state=active]:font-bold data-[state=active]:text-neutral-900 text-neutral-500 rounded-none"
          >
            User
          </TabsTrigger>
          <TabsTrigger
            value="books"
            className="px-4 py-3 text-sm font-medium data-[state=active]:font-bold data-[state=active]:text-neutral-900 text-neutral-500 rounded-none"
          >
            Book List
          </TabsTrigger>
        </TabsList>

        <TabsContent value="borrowed">
          <AdminBorrowedList />
        </TabsContent>

        <TabsContent value="users">
          <AdminUserList />
        </TabsContent>

        <TabsContent value="books">
          <AdminBookList />
        </TabsContent>
      </Tabs>
    </div>
  );
}
