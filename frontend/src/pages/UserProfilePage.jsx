import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MessageCircle } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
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

  return (
    <div className="min-h-screen pt-20 pb-12">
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
          <div className="rounded-2xl bg-base-200 p-10 text-center text-sm text-base-content/70">
            {error}
          </div>
        ) : (
          <>
            <div className="bg-base-300 rounded-2xl p-5 sm:p-7">
              {isLoading && !profileUser ? (
                <div className="flex items-center gap-6 animate-pulse">
                  <div className="size-24 sm:size-32 rounded-full bg-base-200" />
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
                      <img
                        src={profileUser.profilePic || "/avatar.png"}
                        alt={profileUser.fullName}
                        className="size-24 sm:size-32 rounded-full object-cover border-4 border-rose-500/40"
                      />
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
                            {profileUser.fullName}
                          </h1>
                          <p className="text-xs text-base-content/60 capitalize">
                            {isOnline ? "Online now" : profileUser.gender || "Member"}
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

                      <div className="flex items-center justify-center sm:justify-start gap-6 text-sm">
                        <div>
                          <span className="font-bold tabular-nums">
                            {posts.length}
                          </span>{" "}
                          <span className="text-base-content/70">
                            {posts.length === 1 ? "post" : "posts"}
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
    </div>
  );
};

export default UserProfilePage;
