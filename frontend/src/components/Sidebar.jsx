import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { getDisplayName } from "../lib/utils";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import BrandLogo from "./BrandLogo";
import { Check, X } from "lucide-react";

const Sidebar = () => {
  const {
    getUsers,
    getRequests,
    respondToRequest,
    requests,
    users,
    selectedUser,
    setSelectedUser,
    isUsersLoading,
  } = useChatStore();

  const { onlineUsers, authUser } = useAuthStore();

  useEffect(() => {
    getUsers();
    getRequests();
  }, [getRequests, getUsers]);

  if (isUsersLoading) return <SidebarSkeleton />;

  return (
    <aside className="flex h-full w-20 flex-col border-r border-[#eee5de] bg-[#fffdfb] transition-all duration-200 lg:w-72">
      <div className="w-full border-b border-[#eee5de] p-5">
        <div className="flex items-center gap-2">
          <BrandLogo variant="mark" alt="" className="size-8 shrink-0 lg:hidden" />
          <BrandLogo alt="" className="hidden h-8 w-auto shrink-0 lg:block" />
          <span className="hidden text-sm font-medium text-[#766d66] lg:block">
            Connections
          </span>
        </div>
      </div>

      <div className="overflow-y-auto w-full py-3">
        {requests.length > 0 && (
          <section className="px-3 pb-3">
            <h2 className="px-2 pb-2 text-sm font-semibold">
              Message requests ({requests.length})
            </h2>
            {requests.map((request) => (
              <div
                key={request._id}
                className="mb-2 rounded-xl border border-[#eee5de] bg-[#fffaf6] p-3"
              >
                <button
                  className="flex w-full items-center gap-2 text-left"
                  onClick={() => setSelectedUser(request.sender)}
                >
                  <img
                    src={request.sender.profilePic || "/avatar.png"}
                    alt=""
                    className="size-8 rounded-full object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {getDisplayName(request.sender, authUser)}
                    </span>
                    <span className="block truncate text-xs opacity-70">
                      {request.text ||
                        (request.audio
                          ? "Sent a voice message"
                          : "Sent an image")}
                    </span>
                  </span>
                </button>
                <div className="mt-2 flex justify-end gap-1">
                  <button
                    className="btn btn-primary btn-xs"
                    aria-label={`Accept ${request.sender.fullName}'s request`}
                    onClick={() => respondToRequest(request, "accept")}
                  >
                    <Check size={14} />
                    Accept
                  </button>
                  <button
                    className="btn btn-ghost btn-xs"
                    aria-label={`Decline ${request.sender.fullName}'s request`}
                    onClick={() => respondToRequest(request, "decline")}
                  >
                    <X size={14} />
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}
        {users.map((user) => {
          const isOnline = onlineUsers.includes(user._id);
          return (
            <button
              key={user._id}
              onClick={() => setSelectedUser(user)}
              className={`
                w-full p-3 flex items-center gap-3
                hover:bg-[#f8f0ea] transition-colors
                ${selectedUser?._id === user._id ? "bg-[#fff0e8] ring-1 ring-[#f2c8b7]" : ""}
              `}
            >
              <div className="relative mx-auto lg:mx-0">
                <Link
                  to={`/users/${user._id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="block rounded-full hover:opacity-85 transition"
                  title={`View ${user.fullName}'s profile`}
                >
                  <img
                    src={user.profilePic || "/avatar.png"}
                    alt={user.name}
                    className="size-12 rounded-full border-2 border-white object-cover shadow-sm"
                  />
                </Link>
                <span
                  className={`absolute bottom-0 right-0 size-3 rounded-full ring-2 ring-base-100 ${
                    isOnline ? "bg-green-500" : "bg-gray-400"
                  }`}
                  role="img"
                  aria-label={isOnline ? "Online" : "Offline"}
                  title={isOnline ? "Online" : "Offline"}
                />
              </div>

              {/* User info - only visible on larger screens */}
              <div className="hidden lg:block text-left min-w-0">
                <div className="font-medium truncate">
                  {getDisplayName(user, authUser)}
                </div>
              </div>
            </button>
          );
        })}

        {users.length === 0 && (
          <div className="text-center text-zinc-500 py-4">No connections yet</div>
        )}
      </div>
    </aside>
  );
};
export default Sidebar;
