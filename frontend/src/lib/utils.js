export function formatMessageTime(date) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function getUserNickname(userId, authUser) {
  if (!userId || !authUser?.nicknames?.length) return "";
  const match = authUser.nicknames.find(
    (entry) => String(entry.userId) === String(userId),
  );
  return match?.nickname || "";
}

export function getDisplayName(user, authUser) {
  if (!user) return "";
  const nickname = getUserNickname(user._id, authUser);
  return nickname || user.fullName || user.name || "User";
}
