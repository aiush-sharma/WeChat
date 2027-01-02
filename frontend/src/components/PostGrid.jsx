import { useState } from "react";
import { Film, Grid, Heart, Image, Trash2, X } from "lucide-react";

const TABS = [
  { id: "all", label: "Posts", Icon: Grid },
  { id: "image", label: "Photos", Icon: Image },
  { id: "video", label: "Videos", Icon: Film },
];

const formatDate = (value) => {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

const PostGrid = ({
  posts,
  isLoading,
  isOwner,
  emptyLabel = "No posts yet",
  onToggleLike,
  onDeletePost,
}) => {
  const [activeTab, setActiveTab] = useState("all");
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredPosts =
    activeTab === "all"
      ? posts
      : posts.filter((post) => post.mediaType === activeTab);

  const selectedPost =
    posts.find((post) => String(post._id) === String(selectedPostId)) || null;

  const handleDelete = async (postId) => {
    if (!onDeletePost || isDeleting) return;
    setIsDeleting(true);
    try {
      const ok = await onDeletePost(postId);
      if (ok) setSelectedPostId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Instagram-style tabs */}
      <div className="flex justify-center border-t border-base-300">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-5 py-3 text-xs font-semibold uppercase tracking-wider border-t-2 -mt-px transition ${
                isActive
                  ? "border-primary text-base-content"
                  : "border-transparent text-base-content/50 hover:text-base-content/80"
              }`}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-1 sm:gap-2">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="aspect-square rounded-lg bg-base-200 animate-pulse"
            />
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-xl bg-base-200/70 py-14 text-center text-sm text-base-content/60">
          {emptyLabel}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1 sm:gap-2">
          {filteredPosts.map((post) => (
            <button
              key={post._id}
              type="button"
              onClick={() => setSelectedPostId(post._id)}
              className="group relative aspect-square overflow-hidden rounded-md sm:rounded-lg bg-base-200"
              aria-label={post.caption || `View ${post.mediaType} post`}
            >
              {post.mediaType === "video" ? (
                <>
                  <video
                    src={post.mediaUrl}
                    muted
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2 right-2 rounded-full bg-black/60 p-1 text-white">
                    <Film size={13} />
                  </span>
                </>
              ) : (
                <img
                  src={post.mediaUrl}
                  alt={post.caption || "User post"}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              )}

              <div className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/45 group-hover:opacity-100">
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  <Heart size={16} fill="currentColor" />
                  {post.likesCount || 0}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Post viewer modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Post details"
          onClick={() => setSelectedPostId(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl bg-base-200 border border-base-300 shadow-2xl grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Media */}
            <div className="bg-black flex items-center justify-center min-h-[260px] max-h-[55vh] md:max-h-[85vh]">
              {selectedPost.mediaType === "video" ? (
                <video
                  src={selectedPost.mediaUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain max-h-[55vh] md:max-h-[85vh]"
                />
              ) : (
                <img
                  src={selectedPost.mediaUrl}
                  alt={selectedPost.caption || "Post"}
                  className="h-full w-full object-contain max-h-[55vh] md:max-h-[85vh]"
                />
              )}
            </div>

            {/* Sidebar */}
            <div className="flex flex-col justify-between bg-base-100 min-h-[180px]">
              <div>
                <div className="flex items-center justify-between p-4 border-b border-base-300">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={selectedPost.author?.profilePic || "/avatar.png"}
                      alt={selectedPost.author?.fullName || "Author"}
                      className="size-9 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {selectedPost.author?.fullName || "User"}
                      </p>
                      <p className="text-[11px] text-base-content/50">
                        {formatDate(selectedPost.createdAt)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPostId(null)}
                    className="btn btn-ghost btn-sm btn-square"
                    aria-label="Close post viewer"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="p-4 text-sm whitespace-pre-wrap break-words max-h-48 overflow-y-auto">
                  {selectedPost.caption || (
                    <span className="text-base-content/50 italic">No caption</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border-t border-base-300">
                <button
                  type="button"
                  onClick={() => onToggleLike?.(selectedPost._id)}
                  className={`btn btn-ghost btn-sm gap-1.5 ${
                    selectedPost.isLiked ? "text-rose-500" : ""
                  }`}
                >
                  <Heart
                    size={18}
                    fill={selectedPost.isLiked ? "currentColor" : "none"}
                  />
                  <span className="tabular-nums">
                    {selectedPost.likesCount || 0}
                  </span>
                </button>

                {isOwner && (
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedPost._id)}
                    disabled={isDeleting}
                    className="btn btn-ghost btn-sm text-error gap-1.5"
                  >
                    <Trash2 size={16} />
                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostGrid;
