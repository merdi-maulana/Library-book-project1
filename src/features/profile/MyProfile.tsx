import { useState, useRef } from "react";
import defaultProfile from "@/assets/img/author_img.png";
import { Button } from "@/components/ui/button";
import { useProfile, useUpdateProfile } from "@/hooks/useBooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import BorrowedList from "./BorrowedList";
import ReviewList from "./ReviewList";

export default function MyProfile() {
  const { data: user } = useProfile();
  const updateMutation = useUpdateProfile();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openDialog = () => {
    setName(user?.name ?? "");
    setPhone(String(user?.phone ?? ""));
    setPhotoFile(null);
    setPhotoPreview(null);
    setOpen(true);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = () => {
    const formData = new FormData();
    if (name) formData.append("name", name);
    if (phone) formData.append("phone", phone);
    if (photoFile) formData.append("profilePhoto", photoFile);

    updateMutation.mutate(formData, {
      onSuccess: () => {
        toast.success("Profile updated!");
        setOpen(false);
      },
      onError: (err: any) => {
        toast.error(err?.response?.data?.message ?? "Update failed");
      },
    });
  };

  const avatarSrc = photoPreview ?? user?.profilePhoto ?? defaultProfile;
  const displayAvatar = user?.profilePhoto ?? defaultProfile;

  return (
    <div>
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="w-full  bg-neutral-200 !h-12 p-1">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="borrowed">Borrowed List</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        {/* ─── Profile tab ─── */}
        <TabsContent value="profile">
          <Card className="bg-transparent border-none shadow-none gap-2">
            <CardHeader className="px-0">
              <CardTitle className="text-2xl font-bold">Profile</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 pt-6 bg-white rounded-xl py-5">
              <img
                src={displayAvatar}
                alt="profile"
                className="w-16 h-16 rounded-full object-cover"
              />
              <div className="flex items-center justify-between w-full">
                <p className="text-sm font-medium">Name</p>
                <p className="text-sm font-bold">{user?.name}</p>
              </div>
              <div className="flex items-center justify-between w-full">
                <p className="text-sm font-medium">Email</p>
                <p className="text-sm font-bold">{user?.email}</p>
              </div>
              <div className="flex items-center justify-between w-full">
                <p className="text-sm font-medium">Phone</p>
                <p className="text-sm font-bold">{user?.phone}</p>
              </div>
              <Button
                className="w-full h-11 rounded-full font-bold"
                onClick={openDialog}
              >
                Update Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── Borrowed List tab ─── */}
        <TabsContent value="borrowed">
          <BorrowedList />
        </TabsContent>

        {/* ─── Reviews tab ─── */}
        <TabsContent value="reviews">
          <ReviewList />
        </TabsContent>
      </Tabs>

      {/* ─── Update Profile Dialog ─── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Update Profile</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-5 py-2">
            <div className="flex flex-col items-center gap-3">
              <img
                src={avatarSrc}
                alt="preview"
                className="w-20 h-20 rounded-full object-cover border"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={handlePhotoChange}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Change Photo
              </Button>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="edit-phone">Phone</Label>
              <Input
                id="edit-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              className="w-full rounded-full font-bold"
              onClick={handleSubmit}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
