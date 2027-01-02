import { useCallback, useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Heart, Mail, Pencil, PlusSquare, Save, User, X } from "lucide-react";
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
  const [isDpOpen, setIsDpOpen] = useState(false);

  const totalLikes = posts.reduce((sum, post) => sum + (post.likesCount || 0), 0);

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
    <div className="min-h-screen bg-[#fffaf6] pb-12 pt-20">
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <div className="space-y-5 rounded-[28px] border border-[#eee5de] bg-white p-5 shadow-[0_12px_38px_rgba(91,65,48,0.06)] sm:p-7">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsDpOpen(true)}
                className="block rounded-full focus:outline-none focus:ring-2 focus:ring-primary"
                title="View full profile picture"
                aria-label="View full profile picture"
              >
                <img
                  src={selectedImg || authUser.profilePic || "/avatar.png"}
                  alt="Profile"
                  className="size-24 rounded-full border-4 border-primary/30 object-cover transition hover:scale-[1.03] sm:size-32"
                />
              </button>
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

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-5 text-sm">
                <div>
                  <span className="font-bold tabular-nums">{posts.length}</span>{" "}
                  <span className="text-base-content/70">
                    {posts.length === 1 ? "post" : "posts"}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Heart size={14} className="text-primary" fill="currentColor" />
                  <span className="font-bold tabular-nums">{totalLikes}</span>{" "}
                  <span className="text-base-content/70">
                    {totalLikes === 1 ? "like" : "likes"}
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

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-base-200 px-3 py-1 capitalize">
                  <User className="size-3.5 text-primary" />
                  {authUser?.gender || "Not set"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-base-200 px-3 py-1">
                  <Mail className="size-3.5 text-primary" />
                  {authUser?.email}
                </span>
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

      {isDpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Profile picture preview"
          onClick={() => setIsDpOpen(false)}
        >
          <div className="relative max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setIsDpOpen(false)}
              className="btn btn-circle btn-sm absolute -top-3 -right-3 bg-base-100"
              aria-label="Close profile picture"
            >
              <X size={16} />
            </button>
            <img
              src={selectedImg || authUser.profilePic || "/avatar.png"}
              alt={authUser?.fullName || "Profile"}
              className="w-full max-h-[80vh] rounded-2xl object-contain bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
};
export default ProfilePage;
