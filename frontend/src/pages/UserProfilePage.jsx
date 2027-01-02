import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Mail,
  MessageCircle,
  User,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { getUserNickname } from "../lib/utils";
import PostGrid from "../components/PostGrid";

const UserProfilePage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.authUser);
  const onlineUsers = useAuthStore((state) => state.onlineUsers);
  const setSelectedUser = useChatStore((state) => state.setSelectedUser);

  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDpOpen, setIsDpOpen] = useState(false);

  useEffect(() => {
    if (authUser?._id && String(userId) === String(authUser._id)) {
      navigate("/profile", { replace: true });
      return;
    }

    let cancelled = false;
    const loadProfile = async () => {
      setIsLoading(true);
      setError("");
      try {
        const res = await axiosInstance.get(`/posts/user/${userId}`);
        if (!cancelled) {
          setProfileUser(res.data.user);
          setPosts(res.data.posts || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Unable to load profile");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [userId, authUser?._id, navigate]);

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

  const handleMessage = () => {
    if (!profileUser) return;
    setSelectedUser(profileUser);
    navigate("/");
  };

  const isOnline = profileUser && onlineUsers.includes(profileUser._id);
  const totalLikes = posts.reduce((sum, post) => sum + (post.likesCount || 0), 0);
  const nickname = profileUser ? getUserNickname(profileUser._id, authUser) : "";

  return (
    <div className="min-h-screen bg-[#fffaf6] pb-12 pt-20">
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn btn-ghost btn-sm gap-1.5"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        {error ? (
          <div className="rounded-[26px] border border-[#eee5de] bg-white p-10 text-center text-sm text-[#766d66] shadow-sm">
            {error}
          </div>
        ) : (
          <>
            <div className="rounded-[28px] border border-[#eee5de] bg-white p-5 shadow-[0_12px_38px_rgba(91,65,48,0.06)] sm:p-7">
              {isLoading && !profileUser ? (
                <div className="flex items-center gap-6 animate-pulse">
                  <div className="size-24 rounded-full bg-base-200 sm:size-32" />
                  <div className="flex-1 space-y-3">
                    <div className="h-6 w-40 rounded bg-base-200" />
                    <div className="h-4 w-24 rounded bg-base-200" />
                    <div className="h-4 w-64 rounded bg-base-200" />
                  </div>
                </div>
              ) : (
                profileUser && (
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsDpOpen(true)}
                        className="block rounded-full focus:outline-none focus:ring-2 focus:ring-primary"
                        title="View full profile picture"
                        aria-label="View full profile picture"
                      >
                        <img
                          src={profileUser.profilePic || "/avatar.png"}
                          alt={profileUser.fullName}
                          className="size-24 rounded-full border-4 border-primary/30 object-cover transition hover:scale-[1.03] sm:size-32"
                        />
                      </button>
                      <span
                        className={`absolute bottom-1 right-1 size-4 rounded-full ring-2 ring-base-300 ${
                          isOnline ? "bg-green-500" : "bg-gray-400"
                        }`}
                        title={isOnline ? "Online" : "Offline"}
                      />
                    </div>

                    <div className="flex-1 w-full text-center sm:text-left space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <h1 className="text-2xl font-bold">
                            {nickname || profileUser.fullName}
                          </h1>
                          {nickname && (
                            <p className="text-xs text-base-content/60">
                              {profileUser.fullName}
                            </p>
                          )}
                          <p className="text-xs text-base-content/60">
                            {isOnline ? "Online now" : "Offline"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleMessage}
                          className="btn btn-primary btn-sm gap-1.5"
                        >
                          <MessageCircle size={15} />
                          Message
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-5 text-sm">
                        <div>
                          <span className="font-bold tabular-nums">
                            {posts.length}
                          </span>{" "}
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
                        {profileUser.createdAt && (
                          <div>
                            <span className="text-base-content/70">Joined </span>
                            <span className="font-medium">
                              {profileUser.createdAt.split("T")[0]}
                            </span>
                          </div>
                        )}
                      </div>

                      {profileUser.bio ? (
                        <p className="text-sm whitespace-pre-wrap text-base-content/90">
                          {profileUser.bio}
                        </p>
                      ) : (
                        <p className="text-sm italic text-base-content/50">
                          No bio yet
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1 text-xs">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-base-200 px-3 py-1 capitalize">
                          <User size={13} className="text-primary" />
                          {profileUser.gender || "Not set"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-base-200 px-3 py-1">
                          <Mail size={13} className="text-primary" />
                          {profileUser.email || "Connect to view contact"}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>

            <PostGrid
              posts={posts}
              isLoading={isLoading}
              isOwner={false}
              emptyLabel="This user hasn't posted any photos or videos yet."
              onToggleLike={handleToggleLike}
            />
          </>
        )}
      </div>

      {isDpOpen && profileUser && (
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
              src={profileUser.profilePic || "/avatar.png"}
              alt={profileUser.fullName}
              className="w-full max-h-[80vh] rounded-2xl object-contain bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfilePage;
