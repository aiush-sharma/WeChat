import { useCallback, useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Mail, Pencil, PlusSquare, Save, X } from "lucide-react";
import toast from "react-hot-toast";
import { compressImage } from "../lib/compressImage";
import { axiosInstance } from "../lib/axios";
import CreatePostModal from "../components/CreatePostModal";
import PostGrid from "../components/PostGrid";

const MAX_BIO_LENGTH = 160;

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const [selectedImg, setSelectedImg] = useState(null);
  const [bio, setBio] = useState(authUser?.bio || "");
  const [isEditingBio, setIsEditingBio] = useState(false);

  const [posts, setPosts] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    setBio(authUser?.bio || "");
  }, [authUser?.bio]);

  const fetchPosts = useCallback(async () => {
    if (!authUser?._id) return;
    setIsLoadingPosts(true);
    try {
      const res = await axiosInstance.get(`/posts/user/${authUser._id}`);
      setPosts(res.data.posts || []);
    } catch {
      toast.error("Unable to load your posts");
    } finally {
      setIsLoadingPosts(false);
    }
  }, [authUser?._id]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const savedBio = authUser?.bio || "";
  const isBioChanged = bio.trim() !== savedBio.trim();

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64Image = await compressImage(file, { maxDimension: 512, quality: 0.82 });
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
    } catch (error) {
      toast.error(error.message || "Unable to process profile photo");
    }
  };

  const handleBioSubmit = async (e) => {
    e.preventDefault();
    if (!isBioChanged || isUpdatingProfile) {
      setIsEditingBio(false);
      return;
    }
    await updateProfile({ bio: bio.trim() });
    setIsEditingBio(false);
  };

  const handleToggleLike = async (postId) => {
    try {
      const res = await axiosInstance.post(`/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((post) =>
          String(post._id) === String(postId)
            ? { ...post, isLiked: res.data.isLiked, likesCount: res.data.likesCount }
            : post,
        ),
      );
    } catch {
      toast.error("Unable to update like");
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await axiosInstance.delete(`/posts/${postId}`);
      setPosts((prev) => prev.filter((post) => String(post._id) !== String(postId)));
      toast.success("Post deleted");
      return true;
    } catch {
      toast.error("Unable to delete post");
      return false;
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Instagram-style profile header */}
        <div className="bg-base-300 rounded-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="relative shrink-0">
              <img
                src={selectedImg || authUser.profilePic || "/avatar.png"}
                alt="Profile"
                className="size-24 sm:size-32 rounded-full object-cover border-4 border-rose-500/40"
              />
              <label
                htmlFor="avatar-upload"
                className={`absolute bottom-0 right-0 bg-base-content hover:scale-105 p-2 rounded-full cursor-pointer transition-all duration-200 ${
                  isUpdatingProfile ? "animate-pulse pointer-events-none" : ""
                }`}
                title="Change profile photo"
              >
                <Camera className="w-4 h-4 text-base-200" />
                <input
                  type="file"
                  id="avatar-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUpdatingProfile}
                />
              </label>
            </div>

            {/* Info & stats */}
            <div className="flex-1 w-full text-center sm:text-left space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold">{authUser?.fullName}</h1>
                  <p className="text-xs text-base-content/60 capitalize">
                    {authUser?.gender || "Member"}
                  </p>
                </div>
                <div className="flex items-center justify-center sm:justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingBio((prev) => !prev)}
                    className="btn btn-outline btn-sm gap-1.5"
                  >
                    <Pencil size={14} />
                    Edit Bio
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(true)}
                    className="btn btn-primary btn-sm gap-1.5"
                  >
                    <PlusSquare size={15} />
                    New Post
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-6 text-sm">
                <div>
                  <span className="font-bold tabular-nums">{posts.length}</span>{" "}
                  <span className="text-base-content/70">
                    {posts.length === 1 ? "post" : "posts"}
                  </span>
                </div>
                <div>
                  <span className="text-base-content/70">Joined </span>
                  <span className="font-medium">
                    {authUser.createdAt?.split("T")[0]}
                  </span>
                </div>
              </div>

              {isEditingBio ? (
                <form onSubmit={handleBioSubmit} className="space-y-2 pt-1 text-left">
                  <textarea
                    id="profile-bio"
                    rows={2}
                    maxLength={MAX_BIO_LENGTH}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    disabled={isUpdatingProfile}
                    placeholder="Write a short bio about yourself..."
                    className="textarea textarea-bordered w-full bg-base-100 resize-none text-sm"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-base-content/60 tabular-nums">
                      {bio.length}/{MAX_BIO_LENGTH}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBio(savedBio);
                          setIsEditingBio(false);
                        }}
                        className="btn btn-ghost btn-xs gap-1"
                      >
                        <X size={13} />
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!isBioChanged || isUpdatingProfile}
                        className="btn btn-primary btn-xs gap-1"
                      >
                        <Save size={13} />
                        {isUpdatingProfile ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <p className="text-sm whitespace-pre-wrap text-base-content/90">
                  {authUser?.bio || (
                    <span className="text-base-content/50 italic">
                      No bio yet — click Edit Bio to tell people about you.
                    </span>
                  )}
                </p>
              )}

              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-base-content/60 pt-1">
                <Mail className="size-3.5" />
                <span>{authUser?.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Posts grid */}
        <PostGrid
          posts={posts}
          isLoading={isLoadingPosts}
          isOwner
          emptyLabel="Share your first photo or video with New Post."
          onToggleLike={handleToggleLike}
          onDeletePost={handleDeletePost}
        />
      </div>

      <CreatePostModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onPostCreated={(newPost) => setPosts((prev) => [newPost, ...prev])}
      />
    </div>
  );
};
export default ProfilePage;
